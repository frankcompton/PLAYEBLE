export function renderPwaMarkup(pwa) {
    const labels = pwa.labels || {};
    const screenshots = Array.isArray(pwa.screenshots) ? pwa.screenshots : [];
    const reviews = Array.isArray(pwa.reviews) ? pwa.reviews : [];
    const rating = clamp(Number(pwa.rating) || 0, 0, 5);

    return `
        <div class="pwaStorePage">
            <header class="pwaStoreHeader">
                <a class="pwaStoreBrand" href="#" aria-label="${attr(labels.storeName)}"><span class="pwaStoreMark" aria-hidden="true"></span><strong>${html(labels.storeName)}</strong></a>
                <div class="pwaStoreHeaderActions" aria-hidden="true"><span>⌕</span><span>?</span><span class="pwaAvatar"></span></div>
            </header>
            <main class="pwaStoreMain">
                <section class="pwaAppHero">
                    <div class="pwaAppSummary">
                        <div class="pwaAppIdentity">
                            <h1>${html(pwa.appName)}</h1>
                            <a href="#">${html(pwa.provider)}</a>
                            <p>${html(labels.containsAds)} · ${html(labels.inAppPurchases)}</p>
                        </div>
                        <img class="pwaAppLogo" src="${attr(pwa.logo)}" alt="${attr(pwa.appName)}">
                        <div class="pwaAppStats">
                            ${stat(rating.toFixed(1), labels.reviews, pwa.reviewCount, "★")}
                            ${stat(pwa.downloads, labels.downloads, "", "↓")}
                            ${stat("◆", labels.editorsChoice, "", "")}
                            ${stat(pwa.ageRating, labels.ageRating, "", "")}
                        </div>
                        <div class="pwaAppActions">
                            <button class="pwaInstallButton" type="button" data-install="${attr(labels.install)}" data-installing="${attr(labels.installing)}" data-open="${attr(labels.open)}"><span>${html(labels.install)}</span><i class="pwaInstallSpinner" aria-hidden="true"></i></button>
                            <button class="pwaTextAction" type="button"><b>⌯</b>${html(labels.share)}</button>
                            <button class="pwaTextAction" type="button"><b>♡</b>${html(labels.wishlist)}</button>
                        </div>
                        <p class="pwaDevices">▣ ${html(labels.devices)}</p>
                    </div>
                </section>

                <section class="pwaScreenshotRail" aria-label="Screenshots">
                    ${screenshots.map((source) => `<img src="${attr(source)}" alt="Screenshot image">`).join("")}
                </section>

                <div class="pwaContentGrid">
                    <div class="pwaPrimaryContent">
                        <section class="pwaSection pwaAboutSection">
                            <h2>${html(labels.about)} <span>›</span></h2>
                            <p>${multiline(pwa.description)}</p>
                            <div class="pwaUpdated"><span>${html(labels.updated)}</span><strong>${html(pwa.updatedDate)}</strong></div>
                        </section>

                        <section class="pwaSection pwaSafetySection">
                            <h2>${html(labels.dataSafety)} <span>›</span></h2>
                            <div class="pwaSafetyCard"><span>♢</span><p>Данные не передаются третьим лицам<br>Данные зашифрованы при передаче</p></div>
                        </section>

                        <section class="pwaSection pwaRatingsSection">
                            <h2>${html(labels.ratings)} <span>›</span></h2>
                            <div class="pwaRatingOverview"><strong>${rating.toFixed(1)}</strong><div><span class="pwaStars">${stars(rating)}</span><small>${html(pwa.reviewCount)} ${html(labels.reviews)}</small></div></div>
                            <div class="pwaReviews">${reviews.map((review) => reviewMarkup(review, labels, pwa.provider)).join("")}</div>
                            <button class="pwaAllReviews" type="button">${html(labels.seeAllReviews)}</button>
                        </section>

                        <section class="pwaSection pwaWhatsNew">
                            <h2>${html(labels.whatsNew)}</h2>
                            <p>${multiline(pwa.whatsNew)}</p>
                        </section>
                    </div>

                    <aside class="pwaSideContent" aria-hidden="true">
                        <div><strong>Поддержка приложения</strong><span>⌄</span></div>
                        <div><strong>Похожие приложения</strong><span>›</span></div>
                        <article><span class="pwaSimilarIcon">★</span><p><strong>${html(pwa.appName)} Slots</strong><small>${html(pwa.provider)} · ${rating.toFixed(1)} ★</small></p></article>
                        <article><span class="pwaSimilarIcon alt">♛</span><p><strong>Lucky Casino Games</strong><small>Social slots · 4.7 ★</small></p></article>
                    </aside>
                </div>
            </main>
            <footer class="pwaStoreFooter"><strong>${html(labels.storeName)}</strong><span>Условия обслуживания · Конфиденциальность · Разработчики</span></footer>
        </div>`;
}

export function buildPwaDocument(pwa) {
    const markup = renderPwaMarkup(pwa);
    return `<!doctype html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#ffffff">
    <title>${html(pwa.appName)}</title>
    <style>${PWA_CSS}</style>
</head>
<body>${markup}<script>${PWA_INSTALL_SCRIPT}<\/script></body>
</html>`;
}

export function activatePwaInstall(root = document) {
    const button = root.querySelector(".pwaInstallButton");
    if (!button || button.dataset.bound === "true") return;
    button.dataset.bound = "true";
    button.addEventListener("click", () => {
        if (button.classList.contains("is-installing") || button.classList.contains("is-installed")) return;
        button.classList.add("is-installing");
        button.setAttribute("aria-label", button.dataset.installing || "Installing");
        window.setTimeout(() => {
            button.classList.remove("is-installing");
            button.classList.add("is-installed");
            button.querySelector("span").textContent = button.dataset.open || "Open";
        }, 2400);
    });
}

const PWA_INSTALL_SCRIPT = `document.querySelectorAll('.pwaInstallButton').forEach(function(button){button.addEventListener('click',function(){if(button.classList.contains('is-installing')||button.classList.contains('is-installed'))return;button.classList.add('is-installing');button.setAttribute('aria-label',button.dataset.installing||'Installing');setTimeout(function(){button.classList.remove('is-installing');button.classList.add('is-installed');button.querySelector('span').textContent=button.dataset.open||'Open';},2400);});});`;

export const PWA_CSS = `
:root{font-family:Arial,"Helvetica Neue",sans-serif;color:#202124;background:#fff;color-scheme:light}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#fff;color:#202124}button,a{font:inherit}.pwaStorePage{min-height:100vh;background:#fff}.pwaStoreHeader{height:64px;padding:0 28px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e8eaed;background:#fff;position:sticky;top:0;z-index:10}.pwaStoreBrand{display:flex;align-items:center;gap:10px;color:#5f6368;text-decoration:none;font-size:22px}.pwaStoreMark{width:30px;height:34px;display:block;background:conic-gradient(from 220deg at 45% 50%,#34a853 0 25%,#fbbc04 0 50%,#ea4335 0 75%,#4285f4 0);clip-path:polygon(0 0,100% 50%,0 100%,20% 50%)}.pwaStoreHeaderActions{display:flex;align-items:center;gap:24px;color:#5f6368;font-size:24px}.pwaAvatar{width:30px;height:30px;border-radius:50%;background:#e5e7e9}.pwaStoreMain{width:min(1120px,calc(100% - 48px));margin:0 auto;padding:46px 0 70px}.pwaAppSummary{display:grid;grid-template-columns:minmax(0,1fr) 240px;grid-template-areas:"identity logo" "stats logo" "actions logo" "devices logo";column-gap:70px}.pwaAppIdentity{grid-area:identity}.pwaAppIdentity h1{margin:0 0 12px;font-size:52px;line-height:1.04;font-weight:600;letter-spacing:-1.6px}.pwaAppIdentity a{color:#01875f;font-size:16px;font-weight:600;text-decoration:none}.pwaAppIdentity p{margin:6px 0 0;color:#6b7075;font-size:12px}.pwaAppLogo{grid-area:logo;width:240px;height:240px;border-radius:48px;object-fit:cover;box-shadow:0 8px 26px rgba(0,0,0,.18)}.pwaAppStats{grid-area:stats;margin-top:30px;display:flex}.pwaStat{min-width:112px;padding:0 26px;border-right:1px solid #e2e4e7;text-align:center}.pwaStat:first-child{padding-left:0}.pwaStat:last-child{border:0}.pwaStat strong,.pwaStat span,.pwaStat small{display:block}.pwaStat strong{font-size:14px}.pwaStat span{margin-top:5px;color:#5f6368;font-size:18px}.pwaStat small{margin-top:5px;color:#6b7075;font-size:12px}.pwaAppActions{grid-area:actions;margin-top:36px;display:flex;align-items:center;gap:24px}.pwaInstallButton{width:198px;height:48px;display:grid;place-items:center;border:0;border-radius:8px;background:#01875f;color:#fff;font-size:15px;font-weight:700;cursor:pointer}.pwaInstallButton:hover{background:#087f5b}.pwaInstallButton.is-installing{width:48px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px #e1e4e2}.pwaInstallButton.is-installing span{display:none}.pwaInstallSpinner{display:none;width:30px;height:30px;border:3px solid #d5ebe3;border-top-color:#01875f;border-radius:50%;animation:pwaSpin .72s linear infinite}.pwaInstallButton.is-installing .pwaInstallSpinner{display:block}.pwaInstallButton.is-installed{background:#e7f3ef;color:#016c4c;box-shadow:inset 0 0 0 1px #01875f}.pwaTextAction{padding:10px 0;display:flex;align-items:center;gap:8px;border:0;background:transparent;color:#01875f;font-weight:600;cursor:pointer}.pwaTextAction b{font-size:23px}.pwaDevices{grid-area:devices;margin:28px 0 0;color:#5f6368;font-size:14px}.pwaScreenshotRail{margin-top:70px;padding-bottom:14px;display:flex;gap:16px;overflow-x:auto;scrollbar-color:#bdc1c6 transparent;scroll-snap-type:x proximity}.pwaScreenshotRail img{width:220px;aspect-ratio:1/2;flex:0 0 auto;border-radius:10px;object-fit:cover;scroll-snap-align:start;box-shadow:0 1px 3px rgba(0,0,0,.16)}.pwaContentGrid{margin-top:58px;display:grid;grid-template-columns:minmax(0,700px) minmax(230px,1fr);gap:90px}.pwaSection{padding:0 0 36px;margin-bottom:32px;border-bottom:1px solid #e8eaed}.pwaSection h2{margin:0 0 20px;display:flex;justify-content:space-between;font-size:24px;font-weight:500}.pwaSection h2 span{color:#5f6368}.pwaSection>p{margin:0;color:#3c4043;font-size:16px;line-height:1.65;white-space:pre-line}.pwaUpdated{margin-top:28px;display:grid;gap:5px;color:#5f6368;font-size:14px}.pwaUpdated strong{color:#3c4043;font-weight:400}.pwaSafetyCard{padding:20px;display:flex;gap:18px;border:1px solid #dadce0;border-radius:12px;color:#5f6368}.pwaSafetyCard>span{font-size:28px}.pwaSafetyCard p{margin:0;font-size:14px;line-height:1.65}.pwaRatingOverview{display:flex;align-items:center;gap:24px}.pwaRatingOverview>strong{font-size:56px;font-weight:400}.pwaRatingOverview>div{display:grid;gap:8px}.pwaStars{color:#01875f;letter-spacing:2px}.pwaRatingOverview small{color:#5f6368}.pwaReviews{margin-top:32px;display:grid;gap:30px}.pwaReview{font-size:14px}.pwaReviewHeader{display:flex;align-items:center;gap:12px}.pwaReviewAvatar{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#e8f0fe;color:#1967d2;font-weight:700}.pwaReviewHeader strong{flex:1}.pwaReviewMeta{margin:10px 0 8px;display:flex;gap:12px;color:#5f6368;font-size:12px}.pwaReviewMeta span:first-child{color:#01875f;letter-spacing:1px}.pwaReview>p{margin:0;line-height:1.55}.pwaHelpful{margin-top:12px;color:#5f6368;font-size:12px}.pwaHelpful button{margin-left:7px;padding:4px 14px;border:1px solid #dadce0;border-radius:16px;background:#fff}.pwaDeveloperReply{margin:14px 0 0 46px;padding:12px 14px;border-radius:8px;background:#f8f9fa}.pwaDeveloperReply strong{display:block;margin-bottom:4px}.pwaAllReviews{margin-top:28px;padding:10px 18px;border:1px solid #dadce0;border-radius:7px;background:#fff;color:#01875f;font-weight:600}.pwaSideContent{display:grid;align-content:start;gap:28px}.pwaSideContent>div{padding-bottom:22px;display:flex;justify-content:space-between;border-bottom:1px solid #e8eaed;font-size:18px}.pwaSideContent article{display:flex;gap:14px}.pwaSimilarIcon{width:54px;height:54px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(145deg,#8e24aa,#ff7043);color:#fff;font-size:24px}.pwaSimilarIcon.alt{background:linear-gradient(145deg,#1565c0,#26c6da)}.pwaSideContent p{margin:3px 0;display:grid;gap:5px;font-size:14px}.pwaSideContent small{color:#5f6368}.pwaStoreFooter{padding:28px max(24px,calc((100vw - 1120px)/2));display:flex;justify-content:space-between;border-top:1px solid #e8eaed;color:#5f6368;font-size:13px}.pwaStoreFooter strong{font-size:18px}@keyframes pwaSpin{to{transform:rotate(360deg)}}
@media(max-width:760px){.pwaStoreHeader{height:54px;padding:0 16px}.pwaStoreBrand{font-size:19px}.pwaStoreMark{width:25px;height:29px}.pwaStoreHeaderActions{gap:16px;font-size:20px}.pwaStoreMain{width:100%;padding:24px 20px 50px}.pwaAppSummary{grid-template-columns:92px minmax(0,1fr);grid-template-areas:"logo identity" "stats stats" "actions actions" "devices devices";gap:0 18px}.pwaAppLogo{width:92px;height:92px;border-radius:20px}.pwaAppIdentity h1{margin-top:3px;font-size:28px;letter-spacing:-.7px}.pwaAppIdentity a{font-size:14px}.pwaAppIdentity p{font-size:11px;line-height:1.35}.pwaAppStats{margin-top:27px;width:100%;overflow-x:auto}.pwaStat{min-width:96px;padding:0 17px}.pwaStat:first-child{padding-left:5px}.pwaAppActions{margin-top:26px;display:grid;grid-template-columns:1fr auto auto;gap:12px}.pwaInstallButton{width:100%}.pwaInstallButton.is-installing{width:48px;justify-self:start}.pwaTextAction{width:44px;height:44px;padding:0;justify-content:center;font-size:0}.pwaTextAction b{font-size:22px}.pwaDevices{margin-top:20px;font-size:12px;line-height:1.45}.pwaScreenshotRail{margin:38px -20px 0;padding:0 20px 14px;gap:12px}.pwaScreenshotRail img{width:180px;border-radius:8px}.pwaContentGrid{margin-top:38px;display:block}.pwaSideContent{display:none}.pwaSection{padding-bottom:28px;margin-bottom:28px}.pwaSection h2{font-size:20px}.pwaSection>p{font-size:15px}.pwaRatingOverview>strong{font-size:48px}.pwaStoreFooter{padding:24px 20px;display:grid;gap:12px}.pwaStoreFooter span{line-height:1.6}}
`;

function stat(value, label, subvalue, symbol) {
    return `<div class="pwaStat"><strong>${html(value)}</strong><span>${html(symbol)}</span><small>${html(subvalue ? `${subvalue} ${label}` : label)}</small></div>`;
}

function reviewMarkup(review, labels, provider) {
    const rating = clamp(Math.round(Number(review.rating) || 0), 0, 5);
    return `<article class="pwaReview"><div class="pwaReviewHeader"><span class="pwaReviewAvatar">${html(String(review.name || "U").slice(0,1).toUpperCase())}</span><strong>${html(review.name)}</strong><span>⋮</span></div><div class="pwaReviewMeta"><span>${stars(rating)}</span><span>${html(review.date)}</span></div><p>${multiline(review.text)}</p><div class="pwaHelpful">${html(labels.helpful)} <button type="button">${html(labels.yes)}</button><button type="button">${html(labels.no)}</button></div>${review.reply ? `<div class="pwaDeveloperReply"><strong>${html(provider)}</strong><span>${multiline(review.reply)}</span></div>` : ""}</article>`;
}

function stars(value) {
    const filled = clamp(Math.round(Number(value) || 0), 0, 5);
    return `${"★".repeat(filled)}${"☆".repeat(5 - filled)}`;
}

function multiline(value) {
    return html(value).replace(/\n/g, "<br>");
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function html(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function attr(value) {
    return html(value).replace(/`/g, "&#96;");
}
