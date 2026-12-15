#!/usr/bin/env python3
"""Authenticated scenario publisher, registry and remote phone controller."""
from __future__ import annotations
import json, os, re, secrets, shutil, threading
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, unquote, urlparse

HOST=os.environ.get("PUBLISH_HOST","127.0.0.1"); PORT=int(os.environ.get("PUBLISH_PORT","8787")); PUBLISH_KEY=os.environ.get("PUBLISH_KEY","")
OUTPUT_ROOT=Path(os.environ.get("PUBLISH_ROOT","/var/www/playeble/scenarios")); PUBLIC_PATH=os.environ.get("PUBLISH_PUBLIC_PATH","/scenarios").rstrip("/")
MAX_BODY_BYTES=int(os.environ.get("PUBLISH_MAX_BYTES",str(100*1024*1024))); META_NAME=".publisher.json"; LOCK=threading.Lock()
def now(): return datetime.now(timezone.utc).isoformat()
def slugify(value):
    value=re.sub(r"[^a-z0-9]+","-",str(value or "scenario").strip().lower()).strip("-")
    return value[:48] or "scenario"
def safe_id(value): return value if re.fullmatch(r"[a-z0-9-]{8,90}",value or "") else None

class PublisherHandler(BaseHTTPRequestHandler):
    server_version="PlayablePublisher/2.0"
    def do_GET(self):
        parts=[p for p in urlparse(self.path).path.split("/") if p]
        if parts==["health"]: return self.send_json(200,{"ok":True,"version":2,"desktopRawUpload":True,"scenarioRename":True})
        if parts==["scenarios"]:
            if self.authorized(): self.send_json(200,{"scenarios":self.list_scenarios()})
            return
        if len(parts)==3 and parts[0]=="scenarios" and parts[2]=="state": return self.send_phone_state(parts[1])
        self.send_error(404)
    def do_POST(self):
        parts=[p for p in urlparse(self.path).path.split("/") if p]
        if parts==["publish"]:
            if self.authorized(): self.publish()
            return
        if len(parts)==3 and parts[0]=="scenarios" and parts[2]=="command":
            if self.authorized(): self.handle_command(parts[1])
            return
        if len(parts)==3 and parts[0]=="scenarios" and parts[2]=="rename":
            if self.authorized(): self.rename_scenario(unquote(parts[1]))
            return
        if len(parts)==3 and parts[0]=="scenarios" and parts[2]=="client": return self.client_status(parts[1])
        self.send_error(404)
    def do_DELETE(self):
        parts=[p for p in urlparse(self.path).path.split("/") if p]
        if len(parts)==2 and parts[0]=="scenarios":
            if self.authorized(): self.delete_scenario(parts[1])
            return
        self.send_error(404)
    def authorized(self):
        if PUBLISH_KEY and secrets.compare_digest(self.headers.get("X-Publish-Key",""),PUBLISH_KEY): return True
        self.send_json(401,{"error":"Неверный ключ публикации."}); return False
    def read_payload(self,maximum=MAX_BODY_BYTES):
        try: length=int(self.headers.get("Content-Length","0"))
        except ValueError: length=0
        if length<=0 or length>maximum: self.send_json(413,{"error":"Некорректный размер запроса."}); return None
        try: return json.loads(self.rfile.read(length))
        except (json.JSONDecodeError,UnicodeDecodeError): self.send_json(400,{"error":"Некорректные данные запроса."}); return None
    def publish(self):
        has_recording=self.headers.get_content_type()=="application/x-playable-desktop"
        recording_bytes=0
        if has_recording:
            try:
                body_size=int(self.headers.get("Content-Length","0"))
                if body_size>MAX_BODY_BYTES: return self.send_json(413,{"error":"Проект dubl превышает лимит публикации."})
                header=self.rfile.read(4) if body_size>=4 else b""
                header_size=int.from_bytes(header,"little")
                if not 0<header_size<min(16*1024*1024,body_size-12):
                    return self.send_json(400,{"error":"Некорректный пакет сценария ПК."})
                payload=json.loads(self.rfile.read(header_size))
                recording_bytes=body_size-4-header_size
            except ValueError:
                return self.send_json(400,{"error":"Некорректный пакет сценария ПК."})
        else:
            payload=self.read_payload()
        if payload is None and not has_recording: return
        if not isinstance(payload,dict): return self.send_json(400,{"error":"Некорректные данные запроса."})
        html=payload.get("html",""); raw_name=str(payload.get("name") or "scenario"); name=slugify(raw_name); kind=str(payload.get("kind") or "game")
        if kind not in {"game","phone","pwa","desktop"}: kind="game"
        if (kind=="desktop")!=has_recording:
            return self.send_json(400,{"error":"Для сценария ПК нужен проект dubl со всеми файлами."})
        if not isinstance(html,str) or len(html)<1000 or "<html" not in html.lower(): return self.send_json(400,{"error":"В запросе отсутствует собранный HTML."})
        stamp=datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S"); deployment_id=f"{name}-{stamp}-{secrets.token_hex(3)}"; destination=OUTPUT_ROOT/deployment_id
        OUTPUT_ROOT.mkdir(parents=True,exist_ok=True); temporary=OUTPUT_ROOT/f".publishing-{secrets.token_hex(8)}"; temporary.mkdir(mode=0o755)
        scheme=self.headers.get("X-Forwarded-Proto","http").split(",",1)[0].strip(); host=self.headers.get("X-Forwarded-Host",self.headers.get("Host","")).split(",",1)[0].strip(); public_url=f"{scheme}://{host}{PUBLIC_PATH}/{deployment_id}/"
        meta={"id":deployment_id,"name":raw_name,"kind":kind,"url":public_url,"createdAt":now(),"revision":0,"command":"reset","clientStatus":"offline","lastSeen":None}
        if kind=="phone": html=html.replace("__PHONE_SCENARIO_ID__",deployment_id)
        try:
            if has_recording:
                with (temporary/"recording.dubl").open("wb") as recording:
                    magic=self.rfile.read(9)
                    if magic!=b"DUBLPRJ1\n": return self.send_json(400,{"error":"Для публикации нужен переносимый проект dubl."})
                    recording.write(magic)
                    remaining=recording_bytes-len(magic)
                    while remaining:
                        chunk=self.rfile.read(min(remaining,1024*1024))
                        if not chunk: return self.send_json(400,{"error":"Передача проекта dubl прервалась."})
                        recording.write(chunk)
                        remaining-=len(chunk)
                os.chmod(temporary/"recording.dubl",0o644)
            (temporary/"index.html").write_text(html,encoding="utf-8"); (temporary/META_NAME).write_text(json.dumps(meta,ensure_ascii=False),encoding="utf-8")
            os.chmod(temporary/"index.html",0o644); os.chmod(temporary/META_NAME,0o600); os.chmod(temporary,0o755); temporary.rename(destination)
        finally:
            if temporary.exists(): shutil.rmtree(temporary,ignore_errors=True)
        self.send_json(201,{"ok":True,"id":deployment_id,"url":public_url,"kind":kind})
    def list_scenarios(self):
        items=[]; OUTPUT_ROOT.mkdir(parents=True,exist_ok=True)
        for directory in OUTPUT_ROOT.iterdir():
            if not directory.is_dir() or directory.is_symlink() or directory.name.startswith("."): continue
            meta=self.read_meta(directory) or self.legacy_meta(directory)
            meta["online"]=self.is_online(meta); items.append(meta)
        return sorted(items,key=lambda i:i.get("createdAt",""),reverse=True)
    def legacy_meta(self,directory):
        created=datetime.fromtimestamp(directory.stat().st_mtime,timezone.utc).isoformat()
        return {"id":directory.name,"name":directory.name,"kind":"legacy","url":f"{PUBLIC_PATH}/{quote(directory.name)}/","createdAt":created,"clientStatus":"offline","lastSeen":None}
    def rename_scenario(self,scenario_id):
        if not scenario_id or scenario_id.startswith(".") or any(c in scenario_id for c in "/\\:") or not scenario_id.isprintable():
            return self.send_json(400,{"error":"Некорректный идентификатор сценария."})
        payload=self.read_payload(4096)
        if payload is None: return
        name=payload.get("name") if isinstance(payload,dict) else None
        name=name.strip() if isinstance(name,str) else ""
        if not 1<=len(name)<=120 or any(not character.isprintable() for character in name):
            return self.send_json(400,{"error":"Введите название от 1 до 120 символов в одну строку."})
        directory=OUTPUT_ROOT/scenario_id
        try:
            with LOCK:
                if not directory.is_dir() or directory.is_symlink():
                    return self.send_json(404,{"error":"Сценарий не найден."})
                meta=self.read_meta(directory) or self.legacy_meta(directory)
                meta["name"]=name
                self.save_meta(meta,directory)
        except OSError:
            return self.send_json(500,{"error":"Не удалось сохранить название сценария."})
        self.send_json(200,{"ok":True,"id":scenario_id,"name":name})
    def delete_scenario(self,scenario_id):
        scenario_id=safe_id(scenario_id)
        if not scenario_id: return self.send_json(400,{"error":"Некорректный идентификатор сценария."})
        destination=OUTPUT_ROOT/scenario_id
        try:
            if not destination.is_dir() or destination.is_symlink(): return self.send_json(404,{"error":"Сценарий не найден."})
            with LOCK: shutil.rmtree(destination)
        except OSError: return self.send_json(500,{"error":"Не удалось удалить сценарий."})
        self.send_json(200,{"ok":True,"id":scenario_id})
    def send_phone_state(self,scenario_id):
        with LOCK:
            meta=self.load_meta(scenario_id)
            if not meta or meta.get("kind")!="phone": return self.send_json(404,{"error":"Телефонный сценарий не найден."})
            meta["lastSeen"]=now(); self.save_meta(meta)
        self.send_json(200,{"revision":meta.get("revision",0),"command":meta.get("command","reset")})
    def handle_command(self,scenario_id):
        payload=self.read_payload(4096)
        if payload is None: return
        action=payload.get("action")
        if action not in {"push","reset"}: return self.send_json(400,{"error":"Неизвестная команда."})
        with LOCK:
            meta=self.load_meta(scenario_id)
            if not meta or meta.get("kind")!="phone": return self.send_json(404,{"error":"Телефонный сценарий не найден."})
            meta["revision"]=int(meta.get("revision",0))+1; meta["command"]=action; meta["clientStatus"]="push-visible" if action=="push" else "ready"; self.save_meta(meta)
        self.send_json(200,{"ok":True,"revision":meta["revision"],"command":action})
    def client_status(self,scenario_id):
        payload=self.read_payload(4096)
        if payload is None: return
        status=payload.get("status")
        if status not in {"ready","push-visible","bank-loading","bank-open"}: return self.send_json(400,{"error":"Некорректный статус клиента."})
        with LOCK:
            meta=self.load_meta(scenario_id)
            if not meta or meta.get("kind")!="phone": return self.send_json(404,{"error":"Телефонный сценарий не найден."})
            meta["clientStatus"]=status; meta["lastSeen"]=now(); self.save_meta(meta)
        self.send_json(200,{"ok":True})
    def is_online(self,meta):
        if not meta.get("lastSeen"): return False
        try: return (datetime.now(timezone.utc)-datetime.fromisoformat(meta["lastSeen"])).total_seconds()<12
        except (ValueError,TypeError): return False
    def load_meta(self,scenario_id):
        scenario_id=safe_id(scenario_id)
        if not scenario_id: return None
        return self.read_meta(OUTPUT_ROOT/scenario_id)
    def read_meta(self,directory):
        try:
            path=directory/META_NAME
            if path.is_symlink(): return None
            meta=json.loads(path.read_text(encoding="utf-8"))
            return meta if isinstance(meta,dict) else None
        except (OSError,json.JSONDecodeError): return None
    def save_meta(self,meta,directory=None):
        path=(directory if directory is not None else OUTPUT_ROOT/meta["id"])/META_NAME
        temporary=path.with_name(f".publisher-{secrets.token_hex(8)}.tmp")
        try:
            fd=os.open(temporary,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
            with os.fdopen(fd,"w",encoding="utf-8") as file:
                json.dump(meta,file,ensure_ascii=False)
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)
    def send_json(self,status,payload):
        body=json.dumps(payload,ensure_ascii=False).encode("utf-8"); self.send_response(status); self.send_header("Content-Type","application/json; charset=utf-8"); self.send_header("Content-Length",str(len(body))); self.send_header("Cache-Control","no-store"); self.end_headers(); self.wfile.write(body)
    def log_message(self,fmt,*args): print(f"{self.address_string()} - {fmt % args}",flush=True)

if __name__=="__main__":
    if not PUBLISH_KEY: raise SystemExit("PUBLISH_KEY is required")
    OUTPUT_ROOT.mkdir(parents=True,exist_ok=True); ThreadingHTTPServer((HOST,PORT),PublisherHandler).serve_forever()
