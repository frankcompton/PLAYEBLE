export function buildPhoneScenarioDocument(project) {
    const bank = project.bank || {};
    const isCommBank = bank.template === "commbank-au";
    const isANZ = bank.template === "anz-au";
    const hasFixedBottom = isCommBank || isANZ;
    const lockscreenBackground = cssUrl(project.assets?.lockscreen || "assets/lockscreen.png");
    const lockscreenFontRegular = cssUrl(project.assets?.lockscreenFontRegular || "assets/SF-Pro-Display-Regular.otf");
    const lockscreenFontSemibold = cssUrl(project.assets?.lockscreenFontSemibold || "assets/SF-Pro-Display-Semibold.otf");
    const bankFontRegular = cssUrl(project.assets?.bankFontRegular || "assets/CBABeaconSans-Regular.ttf");
    const bankFontBold = cssUrl(project.assets?.bankFontBold || "assets/CBABeaconSans-Bold.ttf");
    const icon = attr(project.assets?.notificationIcon || "assets/imessage.webp");
    const bankLoading = attr(project.assets?.bankLoading || "assets/bank-loading.webp");
    const bankLoadingBackground = cssUrl(project.assets?.bankLoading || "assets/bank-loading.webp");
    const bankAccountSource = isANZ
        ? (project.assets?.bankAccountAfter || project.assets?.bankAccount || "assets/anz_after.webp")
        : isCommBank
            ? (project.assets?.bankAccount || "assets/comm_main.webp")
            : (project.assets?.bankAccount || "assets/us-guide.png");
    const bankAccount = attr(bankAccountSource);
    const bankAccountBackground = cssUrl(bankAccountSource);
    const bankBottom = hasFixedBottom ? attr(project.assets?.bankBottom || (isANZ ? "assets/anz_bot.webp" : "assets/comm_bot.webp")) : "";
    const notification = project.notification || {};
    const money = formatMoney(bank.balanceAfter, bank.currencySymbol || "$");
    const deposit = `+${formatMoney((Number(bank.balanceAfter) || 0) - (Number(bank.balanceBefore) || 0), bank.currencySymbol || "$")}`;
    const bankValues = isANZ
        ? `<span class="bankValue anzFunds">${money}</span><span class="bankValue anzBalance">${money}</span><strong class="bankValue anzTransaction">${deposit}</strong>`
        : `<span class="bankValue available">${money}</span><span class="bankValue balance">${money}</span><strong class="bankValue total">${money}</strong><span class="bankValue credits">${money}</span>`;
    const bankBottomImage = hasFixedBottom ? `<img class="bankBottom" src="${bankBottom}" alt="">` : "";
    const manifest = encodeURIComponent(JSON.stringify({
        name: project.meta?.name || "Phone scenario",
        short_name: "Scenario",
        display: "standalone",
        background_color: "#000000",
        theme_color: "#000000"
    }));

    return `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Scenario"><meta name="format-detection" content="telephone=no"><link rel="manifest" href="data:application/manifest+json,${manifest}"><title>${html(project.meta?.name || "Phone scenario")}</title>
<style>
@font-face{font-family:"Lock SF Pro";src:url("${lockscreenFontRegular}") format("opentype");font-weight:300 500;font-style:normal;font-display:swap}@font-face{font-family:"Lock SF Pro";src:url("${lockscreenFontSemibold}") format("opentype");font-weight:600 800;font-style:normal;font-display:swap}@font-face{font-family:"CBA Beacon";src:url("${bankFontRegular}") format("truetype");font-weight:400;font-style:normal;font-display:swap}@font-face{font-family:"CBA Beacon";src:url("${bankFontBold}") format("truetype");font-weight:700;font-style:normal;font-display:swap}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{width:100%;min-height:100%;margin:0;overflow:hidden;background:#000;font-family:"Lock SF Pro","SF Pro Display",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif}body{height:calc(100dvh + env(safe-area-inset-bottom,0px));min-height:calc(100dvh + env(safe-area-inset-bottom,0px))}.phoneScenario{position:fixed;z-index:0;top:0;right:0;bottom:calc(0px - env(safe-area-inset-bottom,0px));left:0;width:100%;height:auto;overflow:hidden;background:#000 url("${lockscreenBackground}") center/cover no-repeat}.lockUi{position:absolute;z-index:2;inset:0;color:#fff;text-align:center;text-shadow:0 1px 5px rgba(0,0,0,.16);transition:opacity .2s}.lockIcon{position:absolute;top:calc(env(safe-area-inset-top) + clamp(18px,3.8vh,38px));left:50%;width:24px;height:31px;transform:translateX(-50%);fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.lockIcon .lockBody{fill:#fff;stroke:none}.lockDate{position:absolute;top:calc(env(safe-area-inset-top) + clamp(62px,8.5vh,86px));left:12px;right:12px;font-size:clamp(18px,5vw,25px);font-weight:400;line-height:1.15}.lockTime{position:absolute;top:calc(env(safe-area-inset-top) + clamp(88px,11.8vh,118px));left:0;right:0;font-size:clamp(76px,24vw,118px);font-weight:600;line-height:.92;letter-spacing:-.05em;font-variant-numeric:tabular-nums}.quickAction{position:absolute;bottom:calc(env(safe-area-inset-bottom) + clamp(22px,3.5vh,38px));width:clamp(48px,13vw,58px);height:clamp(48px,13vw,58px);display:grid;place-items:center;border:0;border-radius:50%;background:rgba(14,20,30,.46);color:#fff;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.flashlight{left:max(24px,7vw)}.camera{right:max(24px,7vw)}.quickAction svg{width:49%;height:49%;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.notification{position:absolute;z-index:5;top:calc(env(safe-area-inset-top) + clamp(225px,31vh,335px));left:max(10px,3vw);right:max(10px,3vw);padding:10px 13px 13px;border:0;border-radius:20px;background:rgba(242,242,247,.94);color:#111;text-align:left;box-shadow:0 8px 26px rgba(0,0,0,.28);transform:translateY(26px) scale(.98);opacity:0;pointer-events:none;transition:transform .42s cubic-bezier(.2,.82,.22,1),opacity .24s;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);font-family:"Lock SF Pro","SF Pro Display",-apple-system,sans-serif}.notification.is-visible{transform:translateY(0) scale(1);opacity:1;pointer-events:auto}.notificationHead{display:flex;align-items:center;gap:7px;color:#666;font-size:12px;font-weight:400}.notificationHead img{width:25px;height:25px;border-radius:7px;object-fit:contain}.notificationHead b{font-weight:400;letter-spacing:.01em}.notificationHead span{margin-left:auto}.notification>strong{display:block;margin:7px 0 2px;font-size:17px;font-weight:600}.notification>span{display:block;font-size:15px;font-weight:500;line-height:1.2}.bankScreen{position:absolute;z-index:8;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .2s}.bankScreen.is-visible{opacity:1;pointer-events:auto}.bankScreen>img,.bankAccount>img.bankMain{width:100%;height:100%;display:block;object-fit:cover}.bankAccount{position:absolute;inset:0;overflow:hidden}.bankAccount[hidden]{display:none}.bankBottom{position:absolute;z-index:3;right:0;bottom:0;left:0;width:100%;height:auto;display:block;object-fit:fill;pointer-events:none}.bankValue{position:absolute;z-index:2;display:flex;align-items:center;justify-content:flex-end;white-space:nowrap;color:#111;font-family:Arial,sans-serif;font-size:clamp(16px,4.6vw,22px)}.available,.balance,.credits{left:70%;width:26%;height:3.35%}.available{top:25.72%}.balance{top:29.3%;color:#69676a}.total{left:60%;top:72.78%;width:36%;height:4.25%;font-size:clamp(19px,5.6vw,27px);font-weight:700}.credits{top:80.95%}.bankAccount.anz .bankValue{font-family:"Lock SF Pro","SF Pro Display",-apple-system,sans-serif}.anzFunds,.anzBalance{top:17.2%;width:29.5%;height:3.35%;color:#fff;font-size:clamp(20px,5.2vw,29px);font-weight:400}.anzFunds{left:6.2%;justify-content:flex-start;background:transparent}.anzBalance{left:64.3%;background:transparent}.anzTransaction{left:68%;top:49.35%;width:24%;height:4.2%;background:#fff;color:#050505;font-size:clamp(17px,4.7vw,25px);font-weight:600}.connection{display:none}
.lockIcon{top:calc(env(safe-area-inset-top) + clamp(32px,5.5vh,52px));width:12px;height:16px;stroke-width:2.2}.lockTime{left:50%;right:auto;width:max-content;transform:translateX(-50%);display:block;text-align:center;letter-spacing:0;font-kerning:normal;font-variant-numeric:proportional-nums;font-feature-settings:"kern" 1,"pnum" 1}.quickAction svg{width:90%;height:90%}.bankValue{font-family:"CBA Beacon",Arial,sans-serif;font-size:clamp(16px,4.7vw,24px);font-weight:400}.total{font-family:"CBA Beacon",Arial,sans-serif;font-size:clamp(20px,5.7vw,30px);font-weight:700}
</style></head>
<body data-scenario-id="__PHONE_SCENARIO_ID__"><main class="phoneScenario"><section class="lockUi" aria-label="Lock screen"><svg class="lockIcon" viewBox="0 0 24 32" aria-hidden="true"><path d="M6.5 13V8.2C6.5 4.8 8.7 2.5 12 2.5s5.5 2.3 5.5 5.7V13"/><rect class="lockBody" x="3.5" y="12" width="17" height="16" rx="3"/></svg><span class="lockDate"></span><time class="lockTime">00:00</time><button class="quickAction flashlight" type="button" aria-label="Flashlight"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10.5 4.5h11l-1.2 5.2-2.7 3.1v12.7a2.1 2.1 0 0 1-2.1 2.1h-1a2.1 2.1 0 0 1-2.1-2.1V12.8L9.7 9.7l.8-5.2Z"/><path d="M10 9.7h10M13.5 15.5h3"/></svg></button><button class="quickAction camera" type="button" aria-label="Camera"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.3 8.2 11 5.8h10l1.7 2.4h3.1a3.7 3.7 0 0 1 3.7 3.7v11.6a3.7 3.7 0 0 1-3.7 3.7H6.2a3.7 3.7 0 0 1-3.7-3.7V11.9a3.7 3.7 0 0 1 3.7-3.7h3.1Z"/><circle cx="16" cy="17.7" r="6.1"/><circle cx="25" cy="12" r="1" fill="currentColor" stroke="none"/></svg></button></section><button class="notification" type="button"><div class="notificationHead"><img src="${icon}" alt=""><b>${html(notification.appName || "MESSAGES")}</b><span>${html(notification.time || "now")}</span></div><strong>${html(notification.sender || "CommBank")}</strong><span>${html(notification.message || "")}</span></button><section class="bankScreen"><img class="bankLoading" src="${bankLoading}" alt=""><div class="bankAccount${isANZ ? " anz" : ""}" hidden><img class="bankMain" src="${bankAccount}" alt="">${bankValues}${bankBottomImage}</div></section><i class="connection" aria-hidden="true"></i></main>
<script>
(function(){var id=document.body.dataset.scenarioId;var api='/global_constructor/api/scenarios/'+encodeURIComponent(id);var notification=document.querySelector('.notification');var bank=document.querySelector('.bankScreen');var loading=document.querySelector('.bankLoading');var account=document.querySelector('.bankAccount');var dot=document.querySelector('.connection');var clock=document.querySelector('.lockTime');var date=document.querySelector('.lockDate');var revision=-1;var busy=false;function updateClock(){var now=new Date();clock.textContent=new Intl.DateTimeFormat('en-US',{hour:'2-digit',minute:'2-digit',hour12:false}).format(now);date.textContent=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'}).format(now);}updateClock();setInterval(updateClock,10000);function client(status){fetch(api+'/client',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:status})}).catch(function(){});}function reset(){document.body.classList.remove('bank-loading','bank-open');notification.classList.remove('is-visible');bank.classList.remove('is-visible');loading.hidden=false;account.hidden=true;client('ready');}function showPush(){notification.classList.add('is-visible');client('push-visible');}notification.addEventListener('click',function(){document.body.classList.remove('bank-open');document.body.classList.add('bank-loading');notification.classList.remove('is-visible');bank.classList.add('is-visible');client('bank-loading');setTimeout(function(){document.body.classList.remove('bank-loading');document.body.classList.add('bank-open');loading.hidden=true;account.hidden=false;client('bank-open');},1200);});async function poll(){if(busy)return;busy=true;try{var r=await fetch(api+'/state?ts='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error();var s=await r.json();dot.className='connection ready';if(s.revision!==revision){revision=s.revision;if(s.command==='push')showPush();if(s.command==='reset')reset();}}catch(e){dot.className='connection offline';}finally{busy=false;}}reset();poll();setInterval(poll,700);document.addEventListener('visibilitychange',function(){if(!document.hidden){updateClock();client('ready');poll();}});if(navigator.wakeLock){navigator.wakeLock.request('screen').catch(function(){});} })();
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
