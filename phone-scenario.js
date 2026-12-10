export function buildPhoneScenarioDocument(project) {
    const desktop = attr(project.assets?.desktop || "assets/desktop.png");
    const desktopBackground = cssUrl(project.assets?.desktop || "assets/desktop.png");
    const icon = attr(project.assets?.notificationIcon || "assets/imessage.webp");
    const bankLoading = attr(project.assets?.bankLoading || "assets/au-loading.png");
    const bankLoadingBackground = cssUrl(project.assets?.bankLoading || "assets/au-loading.png");
    const bankAccount = attr(project.assets?.bankAccount || "assets/au-guide.png");
    const bankAccountBackground = cssUrl(project.assets?.bankAccount || "assets/au-guide.png");
    const notification = project.notification || {};
    const bank = project.bank || {};
    const money = formatMoney(bank.balanceAfter, bank.currencySymbol || "$");
    const manifest = encodeURIComponent(JSON.stringify({
        name: project.meta?.name || "Phone scenario",
        short_name: "Scenario",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#ffffff"
    }));

    return `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="theme-color" content="#ffffff"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Scenario"><link rel="manifest" href="data:application/manifest+json,${manifest}"><title>${html(project.meta?.name || "Phone scenario")}</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{width:100%;height:100%;min-height:100%;margin:0;overflow:hidden;background-color:#fff;background-image:url("${desktopBackground}");background-repeat:no-repeat;background-position:top center;background-size:100vw calc(var(--app-height,100dvh) + env(safe-area-inset-bottom));font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif}body.bank-loading{background-image:url("${bankLoadingBackground}")}body.bank-open{background-image:url("${bankAccountBackground}")}.phoneScenario{position:fixed;z-index:0;top:0;left:0;width:100vw;height:calc(var(--app-height,100dvh) + env(safe-area-inset-bottom));min-height:calc(100vh + env(safe-area-inset-bottom));overflow:hidden;background:transparent}.desktop{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.notification{position:absolute;z-index:5;top:calc(10px + env(safe-area-inset-top));left:10px;right:10px;padding:10px 13px 13px;border:0;border-radius:20px;background:rgba(242,242,247,.96);color:#111;text-align:left;box-shadow:0 8px 26px rgba(0,0,0,.32);transform:translateY(calc(-100% - 35px));opacity:0;transition:transform .42s cubic-bezier(.2,.82,.22,1),opacity .2s;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}.notification.is-visible{transform:translateY(0);opacity:1}.notificationHead{display:flex;align-items:center;gap:7px;color:#666;font-size:12px;font-weight:400}.notificationHead img{width:25px;height:25px;border-radius:7px;object-fit:contain}.notificationHead b{font-weight:400;letter-spacing:.01em}.notificationHead span{margin-left:auto}.notification>strong{display:block;margin:7px 0 2px;font-size:17px;font-weight:600}.notification>span{display:block;font-size:15px;font-weight:500;line-height:1.2}.bankScreen{position:absolute;z-index:8;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .2s}.bankScreen.is-visible{opacity:1;pointer-events:auto}.bankScreen>img{width:100%;height:100%;display:block;object-fit:cover}.bankAccount{position:absolute;inset:0}.bankAccount[hidden]{display:none}.bankValue{position:absolute;display:flex;align-items:center;justify-content:flex-end;white-space:nowrap;color:#111;font-family:Arial,sans-serif;font-size:clamp(16px,4.6vw,22px)}.available,.balance,.credits{left:70%;width:26%;height:3.35%}.available{top:25.72%}.balance{top:29.3%;color:#69676a}.total{left:60%;top:72.78%;width:36%;height:4.25%;font-size:clamp(19px,5.6vw,27px);font-weight:700}.credits{top:80.95%}.connection{position:absolute;z-index:12;right:11px;bottom:calc(12px + env(safe-area-inset-bottom));width:9px;height:9px;border-radius:50%;background:#ffb340;box-shadow:0 0 0 4px rgba(0,0,0,.25)}.connection.ready{background:#42d87a}.connection.offline{background:#ff453a}
.bankAccount>img{width:100%;height:100%;display:block;object-fit:cover}
</style></head>
<body data-scenario-id="__PHONE_SCENARIO_ID__"><main class="phoneScenario"><img class="desktop" src="${desktop}" alt=""><button class="notification" type="button"><div class="notificationHead"><img src="${icon}" alt=""><b>${html(notification.appName || "MESSAGES")}</b><span>${html(notification.time || "now")}</span></div><strong>${html(notification.sender || "CommBank")}</strong><span>${html(notification.message || "")}</span></button><section class="bankScreen"><img class="bankLoading" src="${bankLoading}" alt=""><div class="bankAccount" hidden><img src="${bankAccount}" alt=""><span class="bankValue available">${money}</span><span class="bankValue balance">${money}</span><strong class="bankValue total">${money}</strong><span class="bankValue credits">${money}</span></div></section><i class="connection" aria-hidden="true"></i></main>
<script>
(function(){var id=document.body.dataset.scenarioId;var api='/global_constructor/api/scenarios/'+encodeURIComponent(id);var notification=document.querySelector('.notification');var bank=document.querySelector('.bankScreen');var loading=document.querySelector('.bankLoading');var account=document.querySelector('.bankAccount');var dot=document.querySelector('.connection');var revision=-1;var busy=false;function fitScreen(){document.documentElement.style.setProperty('--app-height',window.innerHeight+'px');}fitScreen();window.addEventListener('resize',fitScreen);window.addEventListener('orientationchange',fitScreen);function client(status){fetch(api+'/client',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:status})}).catch(function(){});}function reset(){document.body.classList.remove('bank-loading','bank-open');notification.classList.remove('is-visible');bank.classList.remove('is-visible');loading.hidden=false;account.hidden=true;client('ready');}function showPush(){notification.classList.add('is-visible');client('push-visible');}notification.addEventListener('click',function(){document.body.classList.remove('bank-open');document.body.classList.add('bank-loading');notification.classList.remove('is-visible');bank.classList.add('is-visible');client('bank-loading');setTimeout(function(){document.body.classList.remove('bank-loading');document.body.classList.add('bank-open');loading.hidden=true;account.hidden=false;client('bank-open');},1200);});async function poll(){if(busy)return;busy=true;try{var r=await fetch(api+'/state?ts='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error();var s=await r.json();dot.className='connection ready';if(s.revision!==revision){revision=s.revision;if(s.command==='push')showPush();if(s.command==='reset')reset();}}catch(e){dot.className='connection offline';}finally{busy=false;}}reset();poll();setInterval(poll,700);document.addEventListener('visibilitychange',function(){if(!document.hidden){fitScreen();client('ready');poll();}});if(navigator.wakeLock){navigator.wakeLock.request('screen').catch(function(){});} })();
<\/script></body></html>`;
}

function formatMoney(value, currency) {
    return `${html(currency)}${new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0)}`;
}

function html(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function attr(value) {
    return html(value).replace(/`/g, "&#96;");
}

function cssUrl(value) {
    return String(value ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/[\r\n\f]/g, "");
}
