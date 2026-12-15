export function renderPwaMarkup(pwa) {
    if (pwa.storeType === "apple") return renderApplePwaMarkup(pwa);
    return renderGooglePwaMarkup(pwa);
}

function renderGooglePwaMarkup(pwa) {
    const labels = pwa.labels || {};
    const screenshots = Array.isArray(pwa.screenshots) ? pwa.screenshots : [];
    const reviews = Array.isArray(pwa.reviews) ? pwa.reviews : [];
    const rating = clamp(Number(pwa.rating) || 0, 0, 5);

    return `
        <div class="pwaStorePage">
            <header class="pwaStoreHeader">
                <a class="pwaStoreBrand" href="#" aria-label="${attr(labels.storeName)}">${svgIcon("play")}<strong>${html(labels.storeName)}</strong></a>
                <div class="pwaStoreHeaderActions" aria-hidden="true">${svgIcon("search")}${svgIcon("help")}<span class="pwaAvatar"></span></div>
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
                            ${stat(rating.toFixed(1), labels.reviews, pwa.reviewCount, svgIcon("star"))}
                            ${stat(pwa.downloads, labels.downloads)}
                            ${stat("", labels.editorsChoice, "", svgIcon("editor"))}
                            ${stat(pwa.ageRating, labels.ageRating, "", svgIcon("age"))}
                        </div>
                        <div class="pwaAppActions">
                            <button class="pwaInstallButton" type="button" data-install="${attr(labels.install)}" data-installing="${attr(labels.installing)}" data-open="${attr(labels.open)}"><span>${html(labels.install)}</span><i class="pwaInstallSpinner" aria-hidden="true"></i></button>
                            <button class="pwaTextAction" type="button">${svgIcon("share")}${html(labels.share)}</button>
                            <button class="pwaTextAction" type="button">${svgIcon("wishlist")}${html(labels.wishlist)}</button>
                        </div>
                        <p class="pwaDevices">${svgIcon("devices")}<span>${html(labels.devices)}</span></p>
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
                            <div class="pwaSafetyCard" lang="en">
                                <span aria-hidden="true">♢</span>
                                <div>
                                    <small>Sample disclosures</small>
                                    <ul>
                                        <li>No data shared with third parties<br><small>Learn more about how developers declare collection</small></li>
                                        <li>No data collected<br><small>Learn more about how developers declare collection</small></li>
                                        <li>Data is encrypted in transit</li>
                                        <li>You can request that data be deleted</li>
                                    </ul>
                                </div>
                            </div>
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
            <nav class="pwaBottomNav" aria-label="Google Play">
                ${bottomNavItem("games", labels.navGames || "Games", true)}
                ${bottomNavItem("apps", labels.navApps || "Apps")}
                ${bottomNavItem("movies", labels.navMovies || "Movies & TV")}
                ${bottomNavItem("books", labels.navBooks || "Books")}
            </nav>
        </div>`;
}

function renderApplePwaMarkup(pwa) {
    const labels = pwa.labels || {};
    const screenshots = Array.isArray(pwa.screenshots) ? pwa.screenshots : [];
    const reviews = Array.isArray(pwa.reviews) ? pwa.reviews : [];
    const rating = clamp(Number(pwa.rating) || 0, 0, 5);
    const install = labels.appleInstall || "Install";
    const installing = labels.appleInstalling || "Installing…";
    const open = labels.appleOpen || "Open";

    return `
        <div class="appleStorePage">
            <aside class="appleSidebar" aria-hidden="true">
                <strong class="appleSidebarBrand">${svgIcon("apple")}<span>App Store <small>for iPhone</small></span></strong>
                <div class="appleSearch">⌕&nbsp;&nbsp;Search</div>
                <nav>
                    <span>▣ Today</span><span class="is-active">◆ Games</span><span>◈ Apps</span><span>♟ Arcade</span>
                    <small>Categories</small>
                    <span>▦ Categories</span><span>▣ Photo &amp; Video</span><span>⌁ Health &amp; Fitness</span><span>➤ Productivity</span><span>♛ Entertainment</span>
                </nav>
            </aside>
            <main class="appleMain">
                <nav class="appleMobileTopBar" aria-label="App Store navigation"><span aria-hidden="true">‹</span><strong>${html(labels.appleNavApps || "Apps")}</strong></nav>
                <section class="appleHero" style="--apple-icon:url('${attr(pwa.logo)}')">
                    <div class="appleHeroBackdrop"></div>
                    <div class="appleHeroContent">
                        <img class="appleAppIcon" src="${attr(pwa.logo)}" alt="${attr(pwa.appName)}">
                        <div class="appleIdentity">
                            <h1>${html(pwa.appName)}</h1>
                            <h2>${html(pwa.subtitle || "")}</h2>
                            <p>${html(pwa.appleDevice || "Only for iPhone")}</p>
                            <p>${html(pwa.applePriceLine || "Free · Designed for iPhone")}</p>
                            <div class="appleHeroActions">
                                <button class="pwaInstallButton appleInstallButton" type="button" data-install="${attr(install)}" data-installing="${attr(installing)}" data-open="${attr(open)}"><span>${html(install)}</span><i class="pwaInstallSpinner" aria-hidden="true"></i></button>
                                <small>${html(labels.inAppPurchases || "In-App Purchases")}</small>
                                <span class="appleShareIcon" aria-hidden="true">${svgIcon("appleShare")}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section class="appleFacts" aria-label="App information">
                    ${appleFact(`${pwa.reviewCount} ${labels.reviews || "RATINGS"}`, rating.toFixed(1), stars(rating), "appleRatingFact")}
                    ${appleFact("AGE", pwa.ageRating, "Years Old")}
                    ${appleFact("CATEGORY", pwa.appleCategory || "Games", "")}
                    ${appleFact("DEVELOPER", pwa.provider, "")}
                    ${appleFact("LANGUAGE", pwa.appleLanguage || "EN", pwa.appleLanguageName || "English")}
                    ${appleFact("SIZE", String(pwa.appleSize || "19.1 MB").replace(/\s*MB$/i, ""), "MB")}
                </section>

                <section class="appleSection appleMediaSection">
                    <h2>${html(labels.appleScreenshots || "iPhone Screenshots")}</h2>
                    <div class="appleScreenshotRail">${screenshots.map((source) => `<img src="${attr(source)}" alt="Screenshot image">`).join("")}</div>
                    <small>iPhone</small>
                </section>

                <section class="appleSection appleDescription"><p>${multiline(pwa.description)}</p></section>

                <section class="appleSection appleRatings">
                    <h2>${html(labels.ratings || "Ratings & Reviews")}</h2>
                    <div class="appleRatingSummary"><strong>${rating.toFixed(1)}</strong><span class="appleStars">${stars(rating)}</span><small>${html(pwa.reviewCount)} ${html(labels.reviews || "Ratings")}</small></div>
                    <div class="appleReviews">${reviews.map((review) => appleReviewMarkup(review)).join("")}</div>
                </section>

                <section class="appleSection appleWhatsNew">
                    <h2>${html(labels.whatsNew || "What’s New")}</h2>
                    <p>${multiline(pwa.whatsNew)}</p>
                    <small>Version ${html(pwa.appleVersion || "1.1")} · ${html(pwa.updatedDate)}</small>
                </section>

                <section class="appleSection applePrivacy">
                    <h2>${html(labels.applePrivacy || "App Privacy")}</h2>
                    <div class="applePrivacyCard"><span>✋</span><strong>${html(labels.appleDataNotCollected || "Data Not Collected")}</strong><p>The developer does not collect any data from this app.</p></div>
                </section>

                <section class="appleSection appleInformation">
                    <h2>${html(labels.appleInformation || "Information")}</h2>
                    ${appleInfoRow("Provider", pwa.provider)}
                    ${appleInfoRow("Size", pwa.appleSize || "19.1 MB")}
                    ${appleInfoRow("Category", pwa.appleCategory || "Games")}
                    ${appleInfoRow("Compatibility", pwa.appleDevice || "Requires iOS 16 or later")}
                    ${appleInfoRow("Languages", pwa.appleLanguageName || "English")}
                    ${appleInfoRow("Age Rating", pwa.ageRating)}
                </section>
            </main>
            <nav class="appleBottomNav" aria-label="App Store">
                ${appleBottomNavItem("appleToday", labels.appleNavToday || "Today")}
                ${appleBottomNavItem("appleGames", labels.appleNavGames || "Games")}
                ${appleBottomNavItem("appleApps", labels.appleNavApps || "Apps", true)}
                ${appleBottomNavItem("appleArcade", labels.appleNavArcade || "Arcade")}
                ${appleBottomNavItem("appleSearch", labels.appleNavSearch || "Search")}
            </nav>
        </div>`;
}

export function buildPwaDocument(pwa) {
    const bilingual = pwa.language === "ru" || pwa.language === "en";
    const language = bilingual ? pwa.language : "ru";
    const markup = bilingual ? renderBilingualPwaMarkup(pwa, language) : renderPwaMarkup(pwa);
    const manifest = {
        name: pwa.appName || "App",
        short_name: pwa.appName || "App",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#ffffff",
        icons: pwa.logo ? [{ src: pwa.logo, sizes: "512x512", purpose: "any maskable" }] : []
    };
    const manifestHref = `data:application/manifest+json,${encodeURIComponent(JSON.stringify(manifest))}`;
    return `<!doctype html>
<html lang="${language}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#ffffff">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="apple-mobile-web-app-title" content="${attr(pwa.appName)}">
    <link rel="manifest" href="${attr(manifestHref)}">
    <link rel="apple-touch-icon" sizes="512x512" href="${attr(pwa.logo)}">
    <title>${html(pwa.appName)}</title>
    <style>${bilingual ? BILINGUAL_PWA_CSS : fontFaceCss(pwa) + PWA_CSS + PWA_REFERENCE_OVERRIDES + APPLE_STORE_CSS + PWA_SAFETY_COPY_CSS}</style>
</head>
<body>${markup}<script>${bilingual ? "(" + bilingualPwaActor + ")();" : PWA_INSTALL_SCRIPT}<\/script></body>
</html>`;
}

function renderBilingualPwaMarkup(pwa, language) {
    const english = pwa.english || {};
    const copy = (ru, en) => `data-ru="${attr(ru)}" data-en="${attr(en)}"`;
    const label = (tag, ru, en) => `<${tag} ${copy(ru,en)}>${html(language === "en" ? en : ru)}</${tag}>`;
    const descriptionEn = english.description?.trim() || (pwa.description?.startsWith("Jackpot World — это яркие игровые автоматы,") ?
        "Jackpot World brings together colorful slots, jackpots, daily bonuses and quick access to your favorite games." : "");
    const whatsNewEn = english.whatsNew?.trim() || (pwa.whatsNew === "Исправления ошибок и небольшие улучшения." ?
        "Bug fixes and minor improvements." : "");
    const description = label("p", pwa.description, descriptionEn || "This description is available in Russian.");
    const whatsNew = label("p", pwa.whatsNew, whatsNewEn || "The update notes are available in Russian.");
    const screenshots = (pwa.screenshots || []).filter(Boolean).map((src) => `<img src="${attr(src)}" alt="" loading="lazy">`).join("");
    return `
      <header class="pwa-demo-bar">
        ${label("span","Макет приложения","App preview")}
        <div class="pwa-language" aria-label="Language">
          <button type="button" lang="ru" data-language="ru" aria-pressed="${language === "ru"}">RU</button>
          <button type="button" lang="en" data-language="en" aria-pressed="${language === "en"}">EN</button>
        </div>
      </header>
      <main class="pwa-demo">
        <section class="pwa-demo-hero">
          ${pwa.logo ? `<img src="${attr(pwa.logo)}" alt="">` : ""}
          <div><h1>${html(pwa.appName)}</h1><p>${html(pwa.provider)}</p></div>
          <button type="button" id="pwa-demo-install" ${copy("Установить","Install")}>${language === "en" ? "Install" : "Установить"}</button>
        </section>
        <dl class="pwa-demo-facts">
          <div>${label("dt","Рейтинг","Rating")}<dd>${html(pwa.rating)} / 5</dd></div>
          <div>${label("dt","Возраст","Age rating")}<dd>${html(pwa.ageRating)}</dd></div>
          <div>${label("dt","Версия","Version")}<dd>${html(pwa.appleVersion)}</dd></div>
        </dl>
        <section class="pwa-demo-section">${label("h2","О приложении","About this app")}${description}</section>
        ${screenshots ? `<section class="pwa-demo-section">${label("h2","Скриншоты","Screenshots")}<div class="pwa-demo-media">${screenshots}</div></section>` : ""}
        <section class="pwa-demo-section">${label("h2","Что нового","What’s new")}${whatsNew}</section>
      </main>`;
}

function bilingualPwaActor() {
    const button = document.getElementById("pwa-demo-install");
    const languages = document.querySelectorAll("[data-language]");
    const localized = document.querySelectorAll("[data-ru][data-en]");
    function setLanguage(language) {
        document.documentElement.lang = language;
        localized.forEach((element) => { element.textContent = element.dataset[language]; });
        languages.forEach((element) => element.setAttribute("aria-pressed", String(element.dataset.language === language)));
    }
    languages.forEach((control) => control.addEventListener("click", () => setLanguage(control.dataset.language)));
    button.addEventListener("click", () => {
        button.disabled = true;
        button.dataset.ru = "Установка…";
        button.dataset.en = "Installing…";
        setLanguage(document.documentElement.lang);
        window.setTimeout(() => {
            button.dataset.ru = "Готово";
            button.dataset.en = "Done";
            setLanguage(document.documentElement.lang);
        }, 2400);
    });
}

const PWA_SAFETY_COPY_CSS = `
.pwaSafetyCard ul{list-style:none;padding:0;margin:6px 0 0}.pwaSafetyCard li{font-size:14px;line-height:1.55}.pwaSafetyCard li+li{margin-top:12px}.pwaSafetyCard small{font-size:12px}
`;

const BILINGUAL_PWA_CSS = `
:root{font:16px/1.5 system-ui,sans-serif;color:#20283b;background:#eef0f7}*{box-sizing:border-box}body{margin:0}button{font:inherit;cursor:pointer}
.pwa-demo-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px max(16px,calc((100vw - 880px)/2));background:#18223a;color:#fff}
.pwa-language{display:flex;gap:4px;padding:3px;border:1px solid #ffffff50;border-radius:8px}.pwa-language button{border:0;border-radius:5px;background:transparent;color:inherit;padding:5px 10px}.pwa-language button[aria-pressed=true]{background:#e5dcff;color:#30215a}
.pwa-demo{width:min(880px,calc(100% - 32px));margin:24px auto 44px}.pwa-demo-hero{display:flex;align-items:center;gap:16px;padding:22px;border-radius:19px;background:#dcdaf6}
.pwa-demo-hero img{width:72px;height:72px;border-radius:16px;object-fit:cover}.pwa-demo-hero div{flex:1;min-width:0}.pwa-demo-hero h1{margin:0;font-size:clamp(22px,5vw,36px);line-height:1.13;overflow-wrap:anywhere}.pwa-demo-hero p{margin:6px 0 0}.pwa-demo-hero button{border:0;border-radius:8px;padding:9px 16px;background:#4b358f;color:white}.pwa-demo-hero button:disabled{opacity:.7;cursor:default}
.pwa-demo-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}.pwa-demo-facts div,.pwa-demo-section{background:white;border-radius:12px;padding:14px}.pwa-demo-facts dt{color:#5d667a;font-size:.875rem}.pwa-demo-facts dd{margin:4px 0 0;font-weight:700}
.pwa-demo-section{margin:12px 0;padding:18px}.pwa-demo-section h2{margin:0 0 8px;font-size:1.2rem}.pwa-demo-section p{margin:0;white-space:pre-wrap}.pwa-demo-media{display:flex;gap:12px;overflow-x:auto}.pwa-demo-media img{width:min(170px,42vw);aspect-ratio:1/2;object-fit:cover;border-radius:9px}
@media(max-width:520px){.pwa-demo-hero{display:grid;grid-template-columns:auto minmax(0,1fr);padding:16px}.pwa-demo-hero button{grid-column:1/-1}}
`;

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

const PWA_REFERENCE_OVERRIDES = `
:root{font-family:"Google Sans",Roboto,Helvetica,Arial,sans-serif}
body,button,a{font-family:"Google Sans",Roboto,Helvetica,Arial,sans-serif}
.pwaStoreMark{width:32px;height:32px;display:block;flex:0 0 auto;background:none;clip-path:none}
.pwaStoreHeaderActions svg{width:24px;height:24px;display:block;fill:#5f6368}
.pwaAvatar{position:relative;display:block;overflow:hidden}
.pwaAvatar::before{content:"";position:absolute;top:6px;left:11px;width:8px;height:8px;border-radius:50%;background:#bdc1c6}
.pwaAvatar::after{content:"";position:absolute;left:7px;bottom:5px;width:16px;height:9px;border-radius:50% 50% 44% 44%;background:#bdc1c6}
.pwaAppIdentity h1{font-family:"Google Sans",Roboto,Arial,sans-serif;font-size:56px;font-weight:500;line-height:64px;letter-spacing:-.7px}
.pwaAppIdentity a{font-weight:500}
.pwaAppStats{align-items:stretch}
.pwaStat{min-width:132px;padding:0 27px;display:grid;align-content:center;gap:8px}
.pwaStat strong{min-height:22px;display:flex;align-items:center;justify-content:center;gap:2px;font-size:16px;font-weight:500;line-height:22px}
.pwaStat strong svg{width:18px;height:18px;display:block;fill:currentColor}
.pwaStat small{margin:0;color:#5f6368;font-family:Roboto,Arial,sans-serif;font-size:14px;line-height:20px}
.pwaTextAction svg{width:24px;height:24px;display:block;flex:0 0 auto;fill:currentColor}
.pwaInstallButton.is-installing{width:198px;border-radius:8px;background:transparent;box-shadow:none;pointer-events:none}
.pwaInstallSpinner{width:32px;height:32px;border:4px solid #01875f;border-right-color:transparent}
.pwaDevices{display:flex;align-items:center;gap:12px;font-family:Roboto,Arial,sans-serif;font-size:16px;line-height:24px}
.pwaDevices svg{width:24px;height:24px;display:block;flex:0 0 auto;fill:#5f6368}
.pwaSection>p,.pwaReview,.pwaSafetyCard,.pwaUpdated{font-family:Roboto,Arial,sans-serif}
.pwaBottomNav{display:none}
@media(max-width:760px){body{padding-bottom:calc(62px + env(safe-area-inset-bottom))}.pwaStoreHeader{height:calc(54px + env(safe-area-inset-top));padding-top:env(safe-area-inset-top)}.pwaAppIdentity h1{font-size:30px;line-height:36px;letter-spacing:0}.pwaStoreMark{width:28px;height:28px}.pwaStat{min-width:104px;padding:0 16px}.pwaStat small{font-size:12px;line-height:16px}.pwaDevices{font-size:13px;line-height:18px}.pwaTextAction svg{width:23px;height:23px}.pwaInstallButton.is-installing{width:100%;justify-self:stretch}.pwaScreenshotRail{margin:38px 0 0;padding:0 0 14px}.pwaBottomNav{position:fixed;z-index:30;left:0;right:0;bottom:0;min-height:62px;padding:7px 12px calc(5px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(4,1fr);align-items:start;border-top:1px solid #e4e6e8;background:rgba(255,255,255,.97);box-shadow:0 -1px 5px rgba(60,64,67,.08);backdrop-filter:blur(12px)}.pwaBottomNavItem{min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;color:#5f6368;font-family:Roboto,Arial,sans-serif}.pwaBottomNavItem svg{width:23px;height:23px;display:block;fill:currentColor}.pwaBottomNavItem small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:17px}.pwaBottomNavItem.is-active{color:#01875f}}
`;

const APPLE_STORE_CSS = `
.appleStorePage{min-height:100vh;display:grid;grid-template-columns:258px minmax(0,1fr);background:#fff;color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif}
.appleSidebar{position:sticky;top:0;height:100vh;padding:30px 26px;background:#f2f2f4;border-right:1px solid #d9d9dd;color:#2c2c2e}
.appleSidebarBrand{display:flex;align-items:center;gap:7px;font-size:17px}.appleSidebarBrand svg{width:20px;height:20px;fill:currentColor}.appleSidebarBrand small{font-weight:400}
.appleSearch{margin:23px 6px 21px;padding:8px 10px;border:1px solid #d1d1d6;border-radius:6px;background:#fff;color:#8e8e93;font-size:12px}
.appleSidebar nav{display:grid;gap:12px;font-size:15px}.appleSidebar nav span{display:block}.appleSidebar nav .is-active{color:#007aff}.appleSidebar nav small{margin:9px 0 0;color:#6e6e73;font-size:11px}
.appleMain{min-width:0;background:#fff}
.appleMobileTopBar,.appleBottomNav{display:none}
.appleHero{position:relative;height:282px;overflow:hidden;background:#24100b;color:#fff}.appleHeroBackdrop{position:absolute;inset:-45px;background-image:linear-gradient(90deg,rgba(0,0,0,.1),rgba(0,0,0,.55)),var(--apple-icon);background-position:center;background-size:cover;filter:blur(40px) saturate(1.25) brightness(.56);transform:scale(1.25)}
.appleHeroContent{position:relative;z-index:1;width:min(940px,calc(100% - 64px));height:100%;margin:0 auto;display:flex;align-items:center;gap:28px}.appleAppIcon{width:190px;height:190px;flex:0 0 auto;border-radius:38px;object-fit:cover;box-shadow:0 12px 30px rgba(0,0,0,.26)}
.appleIdentity h1{margin:0 0 7px;font-size:34px;line-height:1.05;letter-spacing:-.7px}.appleIdentity h2{margin:0 0 11px;font-size:17px;line-height:1.25}.appleIdentity p{margin:4px 0;color:rgba(255,255,255,.82);font-size:13px}
.appleHeroActions{display:flex;align-items:center;gap:12px}.appleHeroActions>small{max-width:76px;color:rgba(255,255,255,.78);font-size:10px;line-height:1.05}.appleShareIcon{margin-left:auto;color:#fff}.appleShareIcon svg{width:29px;height:29px;display:block}.appleInstallButton{width:88px;height:34px;margin-top:12px;border-radius:18px;background:rgba(255,255,255,.18);color:#fff;font-size:15px;font-weight:700;box-shadow:none}.appleInstallButton:hover{background:rgba(255,255,255,.26)}.appleInstallButton.is-installing{width:88px;border-radius:18px;background:transparent;box-shadow:none}.appleInstallButton .pwaInstallSpinner{width:25px;height:25px;border:3px solid #0a84ff;border-right-color:transparent}.appleInstallButton.is-installed{background:#0a84ff;color:#fff;box-shadow:none}
.appleFacts{padding:27px max(34px,calc((100% - 940px)/2));display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;background:#f5f5f7;border-bottom:1px solid #dedee3}.appleFact{text-align:center}.appleFact small,.appleFact strong,.appleFact span{display:block}.appleFact small{color:#6e6e73;font-size:10px;font-weight:600;letter-spacing:.35px}.appleFact strong{margin-top:8px;font-size:22px;line-height:1.1}.appleFact span{margin-top:6px;color:#6e6e73;font-size:12px}
.appleSection{width:min(940px,calc(100% - 64px));margin:0 auto;padding:34px 0;border-bottom:1px solid #d2d2d7}.appleSection h2{margin:0 0 20px;font-size:24px;line-height:1.2;letter-spacing:-.3px}.appleSection>p{margin:0;color:#3a3a3c;font-size:15px;line-height:1.55;white-space:pre-line}
.appleScreenshotRail{display:flex;gap:18px;overflow-x:auto;padding-bottom:12px;scroll-snap-type:x proximity}.appleScreenshotRail img{width:220px;aspect-ratio:1/2;flex:0 0 auto;border-radius:19px;object-fit:cover;box-shadow:0 1px 5px rgba(0,0,0,.16);scroll-snap-align:start}.appleMediaSection>small{color:#6e6e73}
.appleRatingSummary{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"score stars" "score count";column-gap:18px;align-items:center}.appleRatingSummary>strong{grid-area:score;font-size:58px;line-height:1}.appleRatingSummary .appleStars{grid-area:stars;color:#8e8e93;letter-spacing:1px}.appleRatingSummary>small{grid-area:count;color:#6e6e73}
.appleReviews{margin-top:24px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.appleReview{padding:18px;border-radius:16px;background:#f5f5f7}.appleReview header{display:grid;grid-template-columns:34px 1fr;align-items:center;gap:0 10px}.appleReviewAvatar{grid-row:1/3;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#d9e8fb;color:#0878d1;font-weight:700}.appleReview header strong{font-size:14px}.appleReview header small{color:#8e8e93;font-size:11px}.appleReview>div{margin:12px 0 7px;color:#ff9f0a}.appleReview p{margin:0;font-size:13px;line-height:1.45}
.appleWhatsNew small{display:block;margin-top:16px;color:#6e6e73}.applePrivacyCard{padding:24px;display:grid;grid-template-columns:48px 1fr;gap:5px 16px;border-radius:16px;background:#f5f5f7}.applePrivacyCard>span{grid-row:1/3;font-size:34px}.applePrivacyCard p{margin:0;color:#6e6e73;font-size:13px}.appleInfoRow{padding:11px 0;display:grid;grid-template-columns:180px 1fr;border-top:1px solid #e5e5ea;font-size:14px}.appleInfoRow span{color:#6e6e73}.appleInfoRow strong{font-weight:400}
@media(max-width:760px){
body{padding-bottom:0}.appleStorePage{display:block;padding-bottom:calc(70px + env(safe-area-inset-bottom));font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","Helvetica Neue",Arial,sans-serif}.appleSidebar{display:none}
.appleMobileTopBar{height:calc(52px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 18px 0;display:flex;align-items:center;border-bottom:1px solid #e5e5ea;background:rgba(255,255,255,.94);color:#007aff;font-size:17px;position:relative;z-index:3}.appleMobileTopBar span{margin:-4px 5px 0 -7px;font-size:42px;font-weight:300;line-height:1}.appleMobileTopBar strong{font-weight:400}
.appleHero{height:auto;overflow:visible;background:#fff;color:#1d1d1f}.appleHeroBackdrop{display:none}.appleHeroContent{width:100%;min-height:164px;padding:20px;align-items:stretch;gap:18px;border-bottom:1px solid #e5e5ea}.appleAppIcon{width:124px;height:124px;align-self:flex-start;border:1px solid rgba(0,0,0,.08);border-radius:27px;box-shadow:none}.appleIdentity{min-width:0;height:124px;flex:1;padding-top:3px;display:flex;flex-direction:column}.appleIdentity h1{margin-bottom:4px;font-size:26px;line-height:1.08;font-weight:700;letter-spacing:-.55px;overflow-wrap:anywhere}.appleIdentity h2{margin-bottom:0;color:#8e8e93;font-size:17px;line-height:1.22;font-weight:400;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.appleIdentity>p{display:none}.appleHeroActions{position:static;width:100%;height:34px;margin-top:auto;flex:0 0 34px;gap:10px}.appleHeroActions>small{max-width:68px;color:#8e8e93;font-size:10px;line-height:1.05}.appleShareIcon{color:#007aff}.appleShareIcon svg{width:30px;height:30px}.appleInstallButton,.appleInstallButton.is-installing{width:86px;height:32px;margin:0;border-radius:17px;background:#007aff;color:#fff;font-size:15px;letter-spacing:.1px}.appleInstallButton.is-installing{background:transparent}.appleInstallButton .pwaInstallSpinner{width:26px;height:26px;border-color:#007aff;border-right-color:transparent}.appleInstallButton.is-installed{background:#007aff;color:#fff}
.appleFacts{padding:18px 0 16px;display:flex;gap:0;overflow-x:auto;border-top:0;border-bottom:1px solid #e5e5ea;background:#fff;scrollbar-width:none}.appleFacts::-webkit-scrollbar{display:none}.appleFact{min-width:124px;height:88px;padding:0 14px;display:grid;grid-template-rows:17px 37px 20px;align-content:start;align-items:center;border-right:1px solid #e5e5ea}.appleFact small{grid-row:1;margin:0;color:#8e8e93;font-size:10px;line-height:17px;font-weight:600;letter-spacing:.4px;text-transform:uppercase;white-space:nowrap}.appleFact strong{grid-row:2;margin:0;color:#8e8e93;font-size:22px;line-height:37px;font-weight:500;white-space:nowrap}.appleFact span{grid-row:3;margin:0;color:#8e8e93;font-size:12px;line-height:20px;white-space:nowrap}.appleRatingFact{min-width:150px}.appleRatingFact strong{font-size:27px}.appleRatingFact span{font-size:13px;letter-spacing:-1px}
.appleSection{width:auto;margin:0 20px;padding:24px 0}.appleSection h2{margin-bottom:16px;font-size:22px;letter-spacing:-.35px}.appleSection>p{font-size:16px;line-height:1.45}.appleScreenshotRail{margin-right:-20px;gap:12px}.appleScreenshotRail img{width:188px;border-radius:17px}.appleReviews{grid-template-columns:1fr;overflow-x:auto}.appleReview{min-width:0}.appleRatingSummary>strong{font-size:50px}.appleInfoRow{grid-template-columns:110px 1fr;gap:12px}.applePrivacyCard{grid-template-columns:40px 1fr;padding:18px}.applePrivacyCard>span{font-size:28px}
.appleBottomNav{position:fixed;z-index:50;left:0;right:0;bottom:0;min-height:calc(57px + env(safe-area-inset-bottom));padding:5px 7px calc(4px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(5,1fr);align-items:start;border-top:1px solid rgba(60,60,67,.2);background:rgba(249,249,249,.94);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}.appleBottomNavItem{min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;color:#8e8e93}.appleBottomNavItem svg{width:27px;height:27px;display:block}.appleBottomNavItem small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;line-height:14px}.appleBottomNavItem.is-active{color:#007aff}
}
`;

function bottomNavItem(icon, label, active = false) {
    return `<span class="pwaBottomNavItem${active ? " is-active" : ""}">${svgIcon(icon)}<small>${html(label)}</small></span>`;
}

function appleFact(label, value, detail, className = "") {
    return `<div class="appleFact${className ? ` ${className}` : ""}"><small>${html(label)}</small><strong>${html(value)}</strong>${detail ? `<span>${html(detail)}</span>` : ""}</div>`;
}

function appleBottomNavItem(icon, label, active = false) {
    return `<span class="appleBottomNavItem${active ? " is-active" : ""}">${svgIcon(icon)}<small>${html(label)}</small></span>`;
}

function appleInfoRow(label, value) {
    return `<div class="appleInfoRow"><span>${html(label)}</span><strong>${html(value)}</strong></div>`;
}

function appleReviewMarkup(review) {
    const rating = clamp(Math.round(Number(review.rating) || 0), 0, 5);
    return `<article class="appleReview"><header><span class="appleReviewAvatar">${html(String(review.name || "U").slice(0,1).toUpperCase())}</span><strong>${html(review.name)}</strong><small>${html(review.date)}</small></header><div>${stars(rating)}</div><p>${multiline(review.text)}</p></article>`;
}

function stat(value, label, subvalue = "", icon = "") {
    return `<div class="pwaStat"><strong>${html(value)}${icon}</strong><small>${html(subvalue ? `${subvalue} ${label}` : label)}</small></div>`;
}

function fontFaceCss(pwa) {
    const fonts = pwa.fonts || {};
    const face = (family, source, weight, range = "") => source
        ? `@font-face{font-family:${family};src:url("${attr(source)}") format("woff2");font-style:normal;font-weight:${weight};font-display:swap;${range ? `unicode-range:${range};` : ""}}`
        : "";
    return [
        face('"Google Sans"', fonts.googleSansLatin, "400 700", "U+0000-00FF,U+2000-206F,U+20AC,U+2122"),
        face('"Google Sans"', fonts.googleSansCyrillic, "400 700", "U+0400-052F,U+2116"),
        face("Roboto", fonts.robotoLatin400, 400, "U+0000-00FF,U+2000-206F,U+20AC,U+2122"),
        face("Roboto", fonts.robotoCyrillic400, 400, "U+0400-052F,U+2116"),
        face("Roboto", fonts.robotoLatin500, 500, "U+0000-00FF,U+2000-206F,U+20AC,U+2122")
    ].join("");
}

function svgIcon(name) {
    const icons = {
        apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.7 12.9c0-2.8 2.3-4.1 2.4-4.2a5.2 5.2 0 0 0-4.1-2.2c-1.7-.2-3.4 1-4.3 1-.9 0-2.3-1-3.8-1-1.9 0-3.7 1.1-4.7 2.8-2 3.5-.5 8.7 1.4 11.5.9 1.4 2.1 3 3.6 2.9 1.4-.1 2-1 3.7-1s2.2 1 3.7 1c1.5 0 2.5-1.4 3.5-2.8 1.1-1.6 1.6-3.2 1.6-3.3-.1 0-3-.9-3-4.7ZM13.9 4.7A4.9 4.9 0 0 0 15.1 1a5.1 5.1 0 0 0-3.4 1.7 4.7 4.7 0 0 0-1.2 3.5 4.2 4.2 0 0 0 3.4-1.5Z"/></svg>',
        appleShare: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 15V3m0 0L8.7 6.3M12 3l3.3 3.3M8 9H5.8A1.8 1.8 0 0 0 4 10.8v8.4A1.8 1.8 0 0 0 5.8 21h12.4a1.8 1.8 0 0 0 1.8-1.8v-8.4A1.8 1.8 0 0 0 18.2 9H16"/></svg>',
        appleToday: '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="5" y="3.5" width="18" height="21" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 8h10M9 12h10M9 16h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        appleGames: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M18.5 4.2c2.2-.5 4.6-.6 5.3.1.7.7.6 3.1.1 5.3l-5.3 5.3-5.5-5.5 5.4-5.2Z" fill="currentColor"/><path d="m12.2 10.3-4.8 1.1-3.1 3.1 6.5 1.1 1.4-5.3Zm5.5 5.5-1.1 4.8 1.1 3.1 3.1-3.1 1.1-4.8-4.2 0Z" fill="currentColor"/><path d="m7.4 20.6 3.1-1.1-2-2-1.1 3.1Zm5.6-7.5 1.9 1.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        appleApps: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="m14 4 10 5.1L14 14 4 9.1 14 4Zm-8.5 9.3L14 17.5l8.5-4.2M5.5 17.8 14 22l8.5-4.2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        appleArcade: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M7 10.2c1.6-1.6 3.8-2.3 7-2.3s5.4.7 7 2.3c1.8 1.8 3.5 8.9 1.4 10.3-1.7 1.1-4.2-2.3-5.8-3.1h-5.2c-1.6.8-4.1 4.2-5.8 3.1C3.5 19.1 5.2 12 7 10.2Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 11.5v4M7.5 13.5h4M18.5 12.5h.01M20.5 15h.01" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
        appleSearch: '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m17.5 17.5 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
        play: '<svg class="pwaStoreMark" viewBox="0 0 40 40" aria-hidden="true"><path d="M19.7 19.2 4.3 35.3a4.2 4.2 0 0 0 6.1 2.4l17.4-9.9-8.1-8.6Z" fill="#EA4335"/><path d="m35.3 16.4-7.5-4.3-8.4 7.4 8.5 8.3 7.5-4.2a4.1 4.1 0 0 0-.1-7.2Z" fill="#FBBC04"/><path d="M4.3 4.7a4 4 0 0 0-.1 1.1v28.5c0 .4 0 .7.1 1.1l16-15.7-16-15Z" fill="#4285F4"/><path d="m19.8 20 8-7.9-17.3-9.8a4.2 4.2 0 0 0-6.2 2.4L19.8 20Z" fill="#34A853"/></svg>',
        search: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 1 0 13 15.43l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.49 4.49 0 0 1 9.5 14Z"/></svg>',
        help: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18h2v-2h-2v2Zm1-16a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm0-14a4 4 0 0 0-4 4h2a2 2 0 1 1 4 0c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5a4 4 0 0 0-4-4Z"/></svg>',
        star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27Z"/></svg>',
        editor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10.54 11.09-1.88-1.87-1.02 1.02 2.9 2.9 5.8-5.8-1.02-1.01-4.78 4.76ZM15.8 16.24H8.2L4.41 9.66 8.2 3h7.6l3.79 6.66-3.79 6.58ZM17 1H7L2 9.66l5 8.64V23l5-2 5 2v-4.69l5-8.64L17 1Z"/></svg>',
        age: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5V3Zm2 2v14h10V5H7Zm4 3h2v3h3v2h-3v3h-2v-3H8v-2h3V8Z"/></svg>',
        share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A3 3 0 1 0 15 5c0 .24.04.47.09.7L8.04 9.81A3 3 0 1 0 8.04 14.19l7.12 4.16a2.92 2.92 0 1 0 2.84-2.27Z"/></svg>',
        wishlist: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7 3h10a2 2 0 0 1 2 2v16l-7-3-7 3 .01-16A2 2 0 0 1 7 3Zm5 12.824L17 18V5H7v13l5-2.176ZM13 7v2h2v2h-2v2h-2v-2H9V9h2V7h2Z"/></svg>',
        devices: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h18V4H2v13H0v3h14v-3H4V6Zm20 2h-8v12h8V8Zm-2 9h-4v-7h4v7Z"/></svg>',
        games: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 6H14V4h-4v2H8.5A5.5 5.5 0 0 0 3 11.5V18a2 2 0 0 0 3.41 1.41L9.83 16h4.34l3.42 3.41A2 2 0 0 0 21 18v-6.5A5.5 5.5 0 0 0 15.5 6ZM9 12H7v2H5v-2H3v-2h2V8h2v2h2v2Zm6.5 2a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3-3a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"/></svg>',
        apps: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Zm-8-8v2h2V6H6Zm10 0v2h2V6h-2ZM6 16v2h2v-2H6Zm10 0v2h2v-2h-2Z"/></svg>',
        movies: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 3h3V5H4v1Zm5 0h6V5H9v1Zm8 0h3V5h-3v1ZM4 19h3v-1H4v1Zm5 0h6v-1H9v1Zm8 0h3v-1h-3v1ZM7 8v8h10V8H7Z"/></svg>',
        books: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V3Zm2 2v11.17A3 3 0 0 1 8 16h9V5h-2v7l-3-2-3 2V5H7Zm1 13a1 1 0 0 0 0 2h9v-2H8Z"/></svg>'
    };
    return icons[name] || "";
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
