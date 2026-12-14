async function readDesktopRecording(file) {
    const header = await file.slice(0, 13).arrayBuffer();
    if (header.byteLength !== 13 || new TextDecoder().decode(header.slice(0, 9)) !== "DUBLPRJ1\n") {
        throw new Error("Сохраните проект dubl через «Со всеми файлами…». Для ссылки нужны встроенные видео и звук.");
    }
    const length = new DataView(header).getUint32(9, true);
    if (!length || length > 16 * 1024 * 1024 || length + 13 >= file.size) {
        throw new Error("Повреждён заголовок проекта dubl.");
    }
    const manifest = JSON.parse(await file.slice(13, 13 + length).text());
    const { format, version, project, media } = manifest;
    if (format !== "dubl-project" || version !== 1 || project?.version !== 5 || !Array.isArray(media)) {
        throw new Error("Неподдерживаемый формат проекта dubl.");
    }
    const files = new Set(media.map(({ kind, name, size, offset }) => {
        if (!Number.isSafeInteger(size) || size <= 0 || !Number.isSafeInteger(offset) ||
            offset < 0 || offset + size > file.size - length - 13) {
            throw new Error("Повреждён медиафайл проекта dubl.");
        }
        return kind + ":" + name;
    }));
    const required = [
        ...[...(project.clips || []), ...(project.loops || [])].map(({ file }) =>
            file ? "loop:" + file : "main:" + project.video?.name),
        ...(project.music || []).map(({ file }) => "music:" + file)
    ];
    if (!required.length || required.some((name) => !files.has(name))) {
        throw new Error("В проекте отсутствуют медиафайлы с таймлайна.");
    }
    if (project.video && !files.has("main:" + project.video.name)) {
        throw new Error("В проекте отсутствует основное видео.");
    }
    return { manifest, mediaStart: 13 + length, required: new Set(required) };
}

export async function inspectDesktopRecording(file) {
    await readDesktopRecording(file);
}

export async function compactDesktopRecording(file) {
    const { manifest, mediaStart, required } = await readDesktopRecording(file);
    const media = [];
    const chunks = [];
    let offset = 0;
    for (const entry of manifest.media) {
        if (entry.kind !== "main" && !required.has(entry.kind + ":" + entry.name)) continue;
        const start = mediaStart + entry.offset;
        chunks.push(file.slice(start, start + entry.size));
        media.push({ ...entry, offset });
        offset += entry.size;
    }
    if (media.length === manifest.media.length) return file;
    const project = {
        ...manifest.project,
        library: media.filter((entry) => entry.kind === "loop").map((entry) => entry.name),
        musicLibrary: media.filter((entry) => entry.kind === "music").map((entry) => entry.name),
        sourceFolders: [],
        mediaLinks: [],
        undo: [],
        redo: []
    };
    const text = new TextEncoder();
    const manifestBytes = text.encode(JSON.stringify({ ...manifest, project, media }));
    const length = new DataView(new ArrayBuffer(4));
    length.setUint32(0, manifestBytes.length, true);
    return new File([text.encode("DUBLPRJ1\n"), length.buffer, manifestBytes, ...chunks], file.name, { type: file.type });
}

export async function desktopRecordingStorage(mode, operation) {
    const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open("playable-desktop-recordings", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("recordings");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
    try {
        return await new Promise((resolve, reject) => {
            const transaction = db.transaction("recordings", mode);
            const request = operation(transaction.objectStore("recordings"));
            transaction.oncomplete = () => resolve(request.result);
            transaction.onabort = () => reject(transaction.error);
        });
    } finally {
        db.close();
    }
}

const DESKTOP_CATALOG_ADDITIONS = [
    { name: "Book of Ra", image: "assets/book.webp", provider: "Classic Slots" },
    { name: "Monster Munch Stacks", image: "assets/monster.webp", provider: "Slots" },
    { name: "Pure Ecstasy", image: "assets/pure.webp", provider: "Slots" },
    { name: "Ramses Book", image: "assets/ramses.webp", provider: "Classic Slots" },
    { name: "Hot Wild 7s", image: "assets/sevens.webp", provider: "Classic Slots" },
    { name: "Xmas Drop", image: "assets/xmas.webp", provider: "Slots" },
    { name: "Fortune Dragon: New Year Festival", image: "assets/dragon.webp", provider: "Hold and Win" },
    { name: "Eagles Flight", image: "assets/eagles.webp", provider: "Power Bet" },
    { name: "Kingdom of the Dead", image: "assets/kingdom.webp", provider: "Slots" },
    { name: "Madame Destiny Megaways", image: "assets/madame.webp", provider: "Megaways" },
    { name: "Starlight Princess", image: "assets/princess.webp", provider: "Slots" },
    { name: "Sword of Ares", image: "assets/sword.webp", provider: "Slots" },
    { name: "Wild West Gold Megaways", image: "assets/west.webp", provider: "Megaways" },
    { name: "Horus Treasure Wild", image: "assets/horus.webp", provider: "Slots" },
    { name: "Mystic Chief", image: "assets/mystic.webp", provider: "Slots" },
    { name: "Phoenix Forge", image: "assets/phoenix.webp", provider: "Slots" },
    { name: "Treasure Wild", image: "assets/treasure.webp", provider: "Slots" }
];

export function desktopLobbyProject(project) {
    const settings = project.desktop;
    const slot = desktopSlot(settings);
    const preset = DESKTOP_SLOTS[slot];
    const games = [...project.casino.games];
    const card = Math.min(4, games.length);
    games[card] = { name: preset.name, image: preset.image, provider: preset.category };
    const covers = new Set(games.map(({ image }) => image));
    games.push(...DESKTOP_CATALOG_ADDITIONS.filter(({ image }) => !covers.has(image)));
    return {
        casino: { ...project.casino, games },
        lobbyArtwork: "assets/symbols/coin.webp",
        desktop: { card, loader: preset.loader, recordingName: settings.recordings?.[slot]?.name || preset.recording },
        money: project.money,
        cardImage: project.assets.cards,
        withdrawal: project.desktop.withdrawal ? project.withdrawal : null,
        notification: project.desktop.notification ? project.notification : null,
        bank: project.desktop.bank ? project.bank : null
    };
}

const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const serialize = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
const amount = (value, currency) => currency + " " + new Intl.NumberFormat("en-AU", {
    minimumFractionDigits: 2, maximumFractionDigits: 2
}).format(Number(value) || 0);
const withdrawalValue = (value) => (Number(value) || 0).toLocaleString("en-AU", { maximumFractionDigits: 2 });

export function buildDesktopScenarioDocument(project, { player = "", source = "", preview = false, assetBase } = {}) {
    const { casino, desktop, lobbyArtwork, cardImage, money, withdrawal, notification, bank } = project;
    const heroTitle = casino.hero.title === "125% UP TO A$ 1,333" ? "100% UP TO A$ 2,000" : casino.hero.title;
    const heroSubtitle = casino.hero.subtitle === "+ 250 FREE SPINS" ? "JOIN AND PLAY NOW" : casino.hero.subtitle;
    const next = [withdrawal && "withdrawal", notification && "notification", bank && "bank"].filter(Boolean);
    const theme = { primary: "#7d171b", accent: "#ffc32c", background: "#08090d", surface: "#17181e" };
    const styles = Object.entries(theme).map(([name, fallback]) => {
        const value = casino.theme[name];
        return "--" + name + ":" + (/^#[0-9a-f]{6}$/i.test(value) ? value : fallback);
    }).join(";");
    const format = (value) => escape(amount(value, money.currency));
    const imageSrc = (value) => escape(assetBase && value ? new URL(value, assetBase).href : value);
    const launchIndex = Number(desktop.card);
    const renderCard = (game, playable = false) => {
        const provider = /wintino|lucky dreams/i.test(game.provider) ? "Slots" : game.provider;
        const content = `<img src="${imageSrc(game.image)}" alt=""><strong title="${escape(game.name)}">${escape(game.name)}</strong><small>${escape(provider)}</small>`;
        return playable
            ? `<button type="button" class="card launch" id="launch"${preview ? " disabled" : ""}>${content}</button>`
            : `<article class="card">${content}</article>`;
    };
    const catalog = casino.games.filter((_, index) => index !== launchIndex);
    const cardsPerRow = 6;
    const topGames = casino.games.slice(0, cardsPerRow);
    const newReleases = catalog.slice(-cardsPerRow).reverse();
    const featuredGames = new Set([...topGames, ...newReleases]);
    const remaining = catalog.filter((game) => !featuredGames.has(game));
    const fillRows = (games, offset) => {
        const targetCount = Math.max(cardsPerRow, Math.ceil(games.length / cardsPerRow) * cardsPerRow);
        const start = offset % catalog.length;
        const rotated = [...catalog.slice(start), ...catalog.slice(0, start)];
        return [...new Set([...games, ...rotated])].slice(0, targetCount).map((game) => renderCard(game));
    };
    const gameRows = [
        { title: "Top Games", icon: "★", cards: topGames.map((game, index) => renderCard(game, index === launchIndex)) },
        { title: "New Releases", icon: "✦", cards: newReleases.map((game) => renderCard(game)) },
        { title: "Hold & Win", icon: "♛", cards: fillRows(remaining.slice(0, cardsPerRow), 3) },
        { title: "Classic Slots", icon: "◆", cards: fillRows(remaining.slice(cardsPerRow, 2 * cardsPerRow), 9) },
        { title: "More Slots", icon: "◆", cards: fillRows(remaining.slice(2 * cardsPerRow), 15) }
    ];
    const lobbyRows = gameRows.map(({ title, icon, cards }) => `
        <section class="shelf" aria-label="${escape(title)}">
            <h2><i aria-hidden="true">${icon}</i>${escape(title)}</h2>
            <div class="cards">${cards.join("")}</div>
        </section>`).join("");
    const cardIcon = cardImage ? `<img src="${imageSrc(cardImage)}" alt="Visa and Mastercard">` : "";
    const sections = {
        withdrawal: withdrawal && `
            <div class="withdrawal-card">
                ${cardIcon}
                <div><strong>${escape(withdrawal.cardNumber)}</strong><span>${escape(withdrawal.cardExpiry)}</span></div>
                <span class="withdrawal-edit" aria-hidden="true">✎</span>
            </div>
            <div class="withdrawal-block">
                <label for="withdrawalAmount">Amount</label>
                <div class="withdrawal-amount">
                    <span>${escape(money.currency)}</span>
                    <input id="withdrawalAmount" type="text" inputmode="decimal" autocomplete="off" value="${escape(withdrawalValue(money.finalBalance))}">
                    <button id="withdrawalMax" type="button">MAX</button>
                </div>
                <div class="withdrawal-quick">
                    ${(withdrawal.quickAmounts || []).map((value) => `<button type="button" data-amount="${escape(value)}">${format(value).replace(/\.00$/, "")}</button>`).join("")}
                </div>
                <div class="withdrawal-totals">
                    <div><span>Total money</span><strong>${format(money.finalBalance)}</strong></div>
                    <div><span>Bonus money</span><strong>${format(0)}</strong></div>
                </div>
            </div>
            <div class="withdrawal-block"><span>Email address</span><strong class="withdrawal-email">${escape(withdrawal.email)}</strong></div>
            <button type="submit" class="withdrawal-confirm" id="withdrawalConfirm" value="next">WITHDRAW</button>
            <p class="withdrawal-error" id="withdrawalError" role="alert"></p>`,
        notification: notification && `<h2>${escape(notification.sender)}</h2><p>${escape(notification.appName)} · ${escape(notification.time)}</p><p>${escape(notification.message)}</p><button value="next">${bank ? "Открыть банк" : "Закрыть"}</button>`,
        bank: bank && `<h2>${escape(bank.name)}</h2><p>${escape(bank.accountName)} · ${escape(bank.accountNumber)}</p><strong>${escape(amount(bank.balanceAfter, bank.currencySymbol))}</strong><p>${escape(bank.transactionLabel)} · ${escape(bank.transactionDate)}</p><button value="close">Закрыть</button>`
    };
    const dialogs = next.filter((name) => name !== "withdrawal").map((name) => `<dialog id="${name}"><form method="dialog">${sections[name]}</form></dialog>`).join("");
    const config = serialize({ player, source, name: desktop.recordingName, next, currency: money.currency, startingBalance: Number(money.startBalance) || 0, available: Number(money.finalBalance) || 0 });
    const depositDialogs = `
        <dialog id="walletDialog" aria-label="Wallet">
            <header class="withdrawal-tabs">
                <button id="depositTab" type="button" aria-controls="depositForm" aria-pressed="true">Deposit</button>
                <button id="withdrawalTab" type="button"${withdrawal ? ' aria-controls="withdrawalForm"' : ""} aria-pressed="false" disabled>Withdrawal</button>
            </header>
            <form id="depositForm" method="dialog" autocomplete="off">
                <div class="withdrawal-block deposit-fields">
                    <label for="demoCard">Card number</label>
                    <div class="deposit-card-field">
                        ${cardIcon}
                        <input id="demoCard" type="text" inputmode="numeric" autocomplete="off" aria-describedby="demoCardHint" required>
                    </div>
                    <p id="demoCardHint">Enter your 16-digit card number </p>
                    <label for="depositAmount">Amount</label>
                    <div class="withdrawal-amount">
                        <span>${escape(money.currency)}</span>
                        <input id="depositAmount" type="text" inputmode="decimal" autocomplete="off" required>
                    </div>
                </div>
                <div class="deposit-offer"><span>Deposit bonus</span><strong>100%</strong></div>
                <button type="submit" class="withdrawal-confirm" id="depositConfirm">DEPOSIT</button>
            </form>
            ${withdrawal ? `<form id="withdrawalForm" method="dialog" hidden>${sections.withdrawal}</form>` : ""}
        </dialog>
        <dialog id="depositSuccess" aria-labelledby="depositSuccessTitle">
            <form method="dialog">
                <span class="deposit-success-mark" aria-hidden="true">✓</span>
                <h2 id="depositSuccessTitle">Bonus credited</h2>
                <p><strong id="depositBonusValue"></strong> was added to your balance.</p>
                <div class="deposit-offer"><span>New balance</span><strong id="depositBalanceValue"></strong></div>
                <button type="submit">Continue</button>
            </form>
        </dialog>`;
    return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Casino Lobby</title>
<style>
:root{color-scheme:dark;${styles};font-family:system-ui,sans-serif}
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:var(--background);color:#fff}button{font:inherit;cursor:pointer}button:disabled{cursor:default}
:root{--side-width:clamp(168px,14vw,230px);--gutter:clamp(18px,2.4vw,48px);--line:#ffffff13;--muted:#aeb6c4}
.top{position:sticky;top:0;z-index:3;min-height:68px;display:grid;grid-template-columns:var(--side-width) minmax(0,1fr) auto;align-items:center;gap:20px;padding:8px var(--gutter) 8px 0;background:var(--surface);border-bottom:1px solid var(--line)}
.lobby-title{padding-left:22px;font-size:18px;font-weight:750;white-space:nowrap}.search-display{justify-self:center;width:min(100%,400px);display:flex;align-items:center;gap:10px;padding:11px 14px;border:1px solid var(--line);border-radius:8px;background:var(--background);color:var(--muted);font-size:14px}
.search-icon{width:12px;height:12px;flex-shrink:0;border:1.5px solid;border-radius:50%;position:relative;margin-right:3px}.search-icon::after{content:"";position:absolute;bottom:-3px;right:-4px;width:5px;height:1.5px;background:currentColor;transform:rotate(46deg)}
.wallet{display:flex;align-items:center;font-variant-numeric:tabular-nums}.balance-panel{min-width:105px;border:1px solid var(--line);border-radius:8px;padding:6px 12px;background:var(--background);color:inherit;text-align:left}.balance-panel:enabled:hover,.balance-panel:focus-visible{border-color:var(--accent)}.wallet small{display:block;color:var(--muted);letter-spacing:.1em;font-size:10px}.wallet strong{font-size:clamp(17px,1.5vw,22px);white-space:nowrap}
dialog button{margin-left:12px;border:0;border-radius:8px;padding:10px 16px;background:var(--accent);color:#15110a;font-weight:750}
.layout{display:grid;grid-template-columns:var(--side-width) minmax(0,1fr);min-height:calc(100vh - 68px)}
.sidebar{background:var(--surface);border-right:1px solid var(--line);padding:24px 12px;color:var(--muted)}.sidebar ul{list-style:none;padding:0;margin:0}.sidebar ul+ul{border-top:1px solid var(--line);margin-top:18px;padding-top:18px}
.sidebar li{display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:8px;font-size:14px;font-weight:600;white-space:nowrap}.sidebar .current{color:#fff;background:color-mix(in srgb,var(--accent) 12%,transparent)}.sidebar i,.shelf i{color:var(--accent);font-style:normal;width:18px;text-align:center}
main{width:100%;max-width:1860px;margin:0 auto;padding:22px var(--gutter) 44px}
.hero{position:relative;isolation:isolate;overflow:hidden;min-height:clamp(226px,21vw,326px);display:flex;align-items:center;padding:clamp(22px,4vw,58px);border-radius:14px;border:1px solid var(--line);background:radial-gradient(ellipse at 82% 55%,#a76328 0%,transparent 55%),linear-gradient(106deg,#18121b 4%,var(--primary) 75%,#24151b)}
.hero-copy{position:relative;z-index:1;width:54%;display:grid;justify-items:start;gap:clamp(8px,1vw,16px);text-align:left}.hero small{color:#ffdc9a;font-size:clamp(20px,2.4vw,34px);font-weight:750;text-transform:uppercase;letter-spacing:.09em}.hero h1{margin:0;font-size:clamp(26px,3.4vw,58px);line-height:1.04;letter-spacing:-.03em;text-wrap:balance}.hero p{margin:0;color:#ffebca;font-size:clamp(14px,1.5vw,20px);font-weight:650}
.hero-art{position:absolute;inset:0 0 0 49%;pointer-events:none;background:repeating-radial-gradient(ellipse at 62% 65%,transparent 0 26px,#ffdca623 27px 28px,transparent 29px 44px);mask-image:linear-gradient(90deg,transparent,#000 22%)}
.hero-art img{position:absolute;right:13%;bottom:3%;height:100%;width:min(70%,440px);object-fit:contain;filter:drop-shadow(0 15px 20px #2b100bcc);transform:rotate(-8deg)}
.chip{position:absolute;display:grid;place-items:center;aspect-ratio:1;width:clamp(34px,6vw,88px);border-radius:50%;background:repeating-conic-gradient(#fff0b8 0 13deg,#c88323 14deg 39deg);box-shadow:0 5px #8a4318,0 12px 22px #24100a99;color:#633310;transform:rotate(-28deg);font-style:normal}
.chip::before{content:"";position:absolute;inset:15%;border-radius:50%;border:1px solid #ffe6a1;background:radial-gradient(circle at 35% 20%,#fff0aa,#eaab46 75%)}.chip b{position:relative;font-size:clamp(16px,3vw,38px)}.chip-left{top:22%;left:10%;width:clamp(28px,4.5vw,64px)}.chip-right{top:15%;right:9%;transform:rotate(24deg)}
.categories{display:flex;gap:8px;overflow:hidden;margin-top:16px}.categories span{padding:9px 13px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--muted);font-size:13px;font-weight:650;white-space:nowrap}.categories .current{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 33%,transparent)}
.shelf{margin-top:23px}.shelf h2{display:flex;align-items:center;gap:9px;margin:0 0 11px;font-size:clamp(18px,1.65vw,24px)}
.cards{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;padding:4px;margin:-4px}
.card{min-width:0;display:grid;grid-template-rows:auto auto 1fr;gap:5px;text-align:left;background:var(--surface);color:inherit;border:1px solid var(--line);border-radius:9px;overflow:hidden;padding:0 0 10px}.card img{width:100%;aspect-ratio:16/11;object-fit:cover;background:var(--background)}.card strong,.card small{margin:0 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.card strong{margin-top:4px;font-size:clamp(11px,1.05vw,15px)}.card small{color:var(--muted);font-size:12px}.launch:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media(max-width:1080px){.cards{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){.layout{display:block}.sidebar{display:none}.top{grid-template-columns:minmax(0,1fr) auto}.search-display{display:none}.lobby-title{padding-left:var(--gutter)}.hero-copy{width:72%}.hero-art{left:40%;opacity:.58}.categories{flex-wrap:wrap}}
@media(max-width:440px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.hero-copy{width:90%}}
#screen{position:fixed;inset:0;z-index:5;background:#000;display:grid;place-items:center}
#screen iframe{width:100%;height:100%;border:0;display:block}#screen iframe.waiting{visibility:hidden}
#slotLoader{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:24px;background:#100b12;overflow:hidden}
#slotLoader .backdrop{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.65}
#slotLoader .slot-logo,#slotLoader .progress{position:relative}.slot-logo{width:min(60vw,420px);max-height:34vh;object-fit:contain;filter:drop-shadow(0 6px 20px #000b)}
#slotLoader .progress{width:min(54vw,260px);height:7px;border-radius:10px;background:#0009;border:1px solid #ffdb86;overflow:hidden}
.progress::before{content:"";display:block;width:100%;height:100%;background:linear-gradient(90deg,#eb8627,#ffe997);transform-origin:left;animation:load-slot 1.75s ease-out both}
@keyframes load-slot{from{transform:scaleX(0)}to{transform:scaleX(1)}}
#playerMessage{position:absolute;margin:0;padding:16px;text-align:center;background:#17171d;border-radius:8px;z-index:1}#closePlayer{position:absolute;top:8px;right:8px;min-width:40px;height:40px;border-radius:6px;border:1px solid #ffffff38;background:#101014bb;color:white;font-size:22px;z-index:2;opacity:0}
#closePlayer:hover,#closePlayer:focus-visible,#screen.loading #closePlayer{opacity:1}
dialog{max-width:min(420px,90vw);border:1px solid #ffffff30;border-radius:12px;background:var(--surface);color:inherit;padding:28px}dialog::backdrop{background:#0009}dialog button{margin:12px 0 0}
#walletDialog{width:min(520px,calc(100vw - 28px));max-width:none;max-height:calc(100dvh - 28px);padding:30px 14px 18px;border-radius:20px;background:radial-gradient(ellipse at 50% 0,#45ff1a12,transparent 30%),linear-gradient(#080908,#030403);box-shadow:0 24px 80px #0008;font-family:Arial,Helvetica,sans-serif}
:is(#walletDialog,#depositSuccess)::backdrop{background:#0005;backdrop-filter:blur(4px)}
#walletDialog form{display:flex;flex-direction:column;gap:14px}
.withdrawal-tabs{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;text-align:center;padding:8px 6px 14px;color:#8b8b8b;font-size:clamp(23px,7vw,34px)}
.withdrawal-tabs button{position:relative;margin:0;padding:5px 0 14px;border:0;background:transparent;color:inherit;font:inherit}.withdrawal-tabs button:enabled:hover,.withdrawal-tabs button[aria-pressed="true"]{color:#f4f4f4}.withdrawal-tabs button:disabled{opacity:.55}
.withdrawal-tabs button[aria-pressed="true"]::after{content:"";position:absolute;inset:auto 8% 0;height:4px;border-radius:99px;background:#5cff27;box-shadow:0 0 12px #5cff2780}
.withdrawal-card{display:grid;grid-template-columns:68px minmax(0,1fr) 32px;align-items:center;gap:12px;min-height:110px;padding:15px;border:1px solid #ffffff14;border-radius:18px;background:radial-gradient(circle at 68% 12%,#5fff2d0f,transparent 34%),linear-gradient(145deg,#303130,#202220)}
.withdrawal-card img{width:68px;height:68px;object-fit:contain;transform:scale(1.45)}
.withdrawal-card div{grid-column:2;display:grid;gap:4px}.withdrawal-card div strong{font-size:clamp(25px,7vw,34px);line-height:1}.withdrawal-card div span,.withdrawal-edit{color:#d3d3d3}.withdrawal-edit{font-size:25px;text-align:center}
.withdrawal-block{padding:16px;border-radius:18px;background:#171917}.withdrawal-block>label,.withdrawal-block>span{display:block;color:#aaa;margin-bottom:8px;font-size:18px}
.withdrawal-amount{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:7px;min-height:74px;padding:0 10px 0 16px;border:2px solid #666;border-radius:14px;background:#080908;font-variant-numeric:tabular-nums}
.withdrawal-amount>span{font-size:29px;font-weight:600}.withdrawal-amount input{min-width:0;width:100%;padding:0;border:0;outline:none;background:transparent;color:#fff;font:600 clamp(24px,6vw,32px)/1 Arial}
.withdrawal-amount:has(input:focus-visible){border-color:#929692}
.withdrawal-quick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.withdrawal-quick:empty{display:none}
#walletDialog .withdrawal-amount button,#walletDialog .withdrawal-quick button{margin:0;padding:10px 4px;border:1px solid #717171;border-radius:12px;background:transparent;color:#eee;font-size:clamp(12px,3.6vw,16px);font-weight:400}
#walletDialog .withdrawal-amount button{padding:11px 12px;background:#161816}
.withdrawal-totals{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:15px}.withdrawal-totals div{display:grid;gap:4px}.withdrawal-totals div:last-child{text-align:right}.withdrawal-totals span{font-size:15px;color:#aaa}.withdrawal-totals strong,.withdrawal-email{font-size:18px;color:#f4f4f4}.withdrawal-email{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#walletDialog .withdrawal-confirm{width:calc(100% - 28px);min-height:60px;margin:17px auto 0;border-radius:17px;background:linear-gradient(#65df3e,#3eae2a);color:white;font-size:22px;font-weight:800;box-shadow:0 0 22px #5cff2726}
.withdrawal-confirm:disabled{opacity:.42}.withdrawal-error{min-height:18px;margin:-6px 10px 0;text-align:center;color:#ff796f;font-size:13px}
.deposit-card-field{display:flex;align-items:center;gap:8px;min-height:54px;padding:0 12px;border:1px solid #666;border-radius:10px;background:#080908}.deposit-card-field:focus-within{border-color:#929692}.deposit-card-field img{width:42px;height:42px;object-fit:contain;transform:scale(1.45)}.deposit-card-field input{width:100%;min-width:0;padding:9px 0;border:0;outline:none;background:transparent;color:white;font:inherit;font-variant-numeric:tabular-nums}.deposit-fields p{color:#aeb6af;font-size:13px;margin:7px 0 20px}
.deposit-offer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border:1px solid #5cff2738;border-radius:12px;background:#5cff270e;color:#cdf7c7}
#depositSuccess{width:min(390px,calc(100vw - 28px));border-color:#5cff2759;border-radius:20px;background:radial-gradient(ellipse at 50% 0,#244127,#111713 70%);text-align:center}
.deposit-success-mark{display:grid;place-items:center;width:56px;height:56px;margin:auto;border-radius:50%;background:#5cff2723;color:#8afb64;font-size:27px}
#depositSuccess h2{margin:14px 0 6px}#depositSuccess p{margin:0 0 18px;color:#c6d0c8}#depositSuccess button{width:100%;background:#65df3e}
</style></head>
<body><header class="top"><strong class="lobby-title">Lobby</strong><div class="search-display"><i class="search-icon" aria-hidden="true"></i>Games, categories, providers</div>
<div class="wallet"><button id="balanceButton" class="balance-panel" type="button" aria-haspopup="dialog" aria-controls="walletDialog"${preview ? " disabled" : ""}><small>BALANCE</small><strong id="balance" aria-live="polite">${format(money.startBalance)}</strong></button></div></header>
<div class="layout"><aside class="sidebar" aria-label="Casino sections">
    <ul><li class="current"><i aria-hidden="true">⌂</i>Lobby</li><li><i aria-hidden="true">◆</i>Slots</li><li><i aria-hidden="true">♠</i>Live Casino</li><li><i aria-hidden="true">♛</i>Jackpots</li></ul>
    <ul><li><i aria-hidden="true">✦</i>Promotions</li><li><i aria-hidden="true">★</i>Tournaments</li></ul>
</aside><main>
    <section class="hero">
        <div class="hero-copy"><small>WELCOME BONUS</small><h1>${escape(heroTitle)}</h1><p>${escape(heroSubtitle)}</p></div>
        <div class="hero-art" aria-hidden="true"><i class="chip chip-left"><b>♦</b></i>${lobbyArtwork ? `<img src="${imageSrc(lobbyArtwork)}" alt="">` : ""}<i class="chip chip-right"><b>♠</b></i></div>
    </section>
    <div class="categories" aria-label="Game categories"><span class="current">All Games</span><span>Popular</span><span>New Releases</span><span>Hold &amp; Win</span><span>Jackpots</span><span>Live Casino</span></div>
    ${lobbyRows}
</main></div>
<div id="screen" hidden><div id="slotLoader" role="status" aria-label="Загрузка игры" hidden><img class="backdrop" src="${imageSrc(desktop.loader.background)}" alt=""><img class="slot-logo" src="${imageSrc(desktop.loader.logo)}" alt=""><div class="progress"></div></div><button type="button" id="closePlayer" aria-label="Закрыть плеер">×</button><p id="playerMessage" role="status" hidden></p></div>${dialogs}${depositDialogs}
${preview ? "" : '<script>(' + desktopActor + ')(' + config + ');</script>'}
</body></html>`;
}

function desktopActor(config) {
    const screen = document.getElementById("screen");
    const launch = document.getElementById("launch");
    const loader = document.getElementById("slotLoader");
    const message = document.getElementById("playerMessage");
    const balanceButton = document.getElementById("balanceButton");
    const wallet = document.getElementById("walletDialog");
    const withdrawal = document.getElementById("withdrawalForm");
    const depositForm = document.getElementById("depositForm");
    const depositTab = document.getElementById("depositTab");
    const withdrawalTab = document.getElementById("withdrawalTab");
    const depositSuccess = document.getElementById("depositSuccess");
    const balanceLabel = document.getElementById("balance");
    const moneyFormat = new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const formatBalance = (value) => config.currency + " " + moneyFormat.format(value);
    let balance = config.startingBalance;
    let depositCredited = false;
    let session;

    function preparePlayer() {
        const frame = document.createElement("iframe");
        frame.title = "Slot playback";
        // The bundled player shares the lobby's activation for audible playback.
        frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
        frame.setAttribute("allow", "autoplay");
        frame.className = "waiting";
        const loaded = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
        frame.srcdoc = config.player;
        screen.prepend(frame);
        return { frame, loaded };
    }

    let player = preparePlayer();

    function showError(text) {
        loader.hidden = true;
        message.textContent = text || "Не удалось открыть запись слота.";
        message.hidden = false;
    }

    function openBlock(index) {
        if (!config.next[index]) return;
        if (config.next[index] === "withdrawal") {
            resetWithdrawal();
            openWallet("withdrawal");
            return;
        }
        const dialog = document.getElementById(config.next[index]);
        dialog.returnValue = "";
        dialog.showModal();
        dialog.addEventListener("close", () => {
            if (dialog.returnValue === "next") openBlock(index + 1);
        }, { once: true });
    }

    const cardInput = depositForm.querySelector("#demoCard");
    const depositAmount = depositForm.querySelector("#depositAmount");
    const depositConfirm = depositForm.querySelector("#depositConfirm");

    function formatCardInput() {
        const caret = cardInput.selectionStart ?? cardInput.value.length;
        const digitsBeforeCaret = cardInput.value.slice(0, caret).replace(/\D/g, "").length;
        const digits = cardInput.value.replace(/\D/g, "").slice(0, 16);
        const formatted = (digits.match(/.{1,4}/g) || []).join(" ");
        if (formatted === cardInput.value) return;
        cardInput.value = formatted;
        const position = Math.min(formatted.length, digitsBeforeCaret + Math.floor(Math.max(0, digitsBeforeCaret - 1) / 4));
        cardInput.setSelectionRange(position, position);
    }

    cardInput.addEventListener("input", formatCardInput);
    cardInput.addEventListener("beforeinput", (event) => {
        const caret = cardInput.selectionStart;
        if (!event.cancelable || caret === null || caret !== cardInput.selectionEnd) return;
        const backward = event.inputType === "deleteContentBackward" && cardInput.value[caret - 1] === " ";
        const forward = event.inputType === "deleteContentForward" && cardInput.value[caret] === " ";
        if (!backward && !forward) return;
        event.preventDefault();
        const start = backward ? caret - 2 : caret;
        cardInput.setRangeText("", start, start + 2, "start");
        formatCardInput();
    });

    function openWallet(tab) {
        const showWithdrawal = tab === "withdrawal" && Boolean(withdrawal) && !withdrawalTab.disabled;
        depositForm.hidden = showWithdrawal;
        if (withdrawal) withdrawal.hidden = !showWithdrawal;
        depositTab.setAttribute("aria-pressed", String(!showWithdrawal));
        withdrawalTab.setAttribute("aria-pressed", String(showWithdrawal));
        if (!wallet.open) {
            wallet.returnValue = "";
            wallet.showModal();
        }
    }

    balanceButton.addEventListener("click", () => {
        if (withdrawal && !withdrawalTab.disabled) openBlock(0);
        else openWallet("deposit");
    });
    depositTab.addEventListener("click", () => openWallet("deposit"));
    withdrawalTab.addEventListener("click", () => openWallet("withdrawal"));
    wallet.addEventListener("close", () => {
        depositForm.reset();
        cardInput.setCustomValidity("");
        depositAmount.setCustomValidity("");
        if (wallet.returnValue === "next") openBlock(1);
    });

    cardInput.addEventListener("input", () => cardInput.setCustomValidity(""));
    depositAmount.addEventListener("input", () => depositAmount.setCustomValidity(""));

    depositForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (depositCredited) return;
        if (!/^\d{16}$/.test(cardInput.value.replaceAll(" ", ""))) {
            cardInput.setCustomValidity("Enter a 16-digit card number.");
            cardInput.reportValidity();
            return;
        }
        const parts = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(depositAmount.value.trim());
        const depositCents = parts ? Number(parts[1]) * 100 + Number((parts[2] || "").padEnd(2, "0")) : 0;
        const totalCents = Math.round(balance * 100) + depositCents * 2;
        if (depositCents <= 0 || !Number.isSafeInteger(depositCents * 2) || !Number.isSafeInteger(totalCents)) {
            depositAmount.setCustomValidity("Enter a positive amount with up to two decimal places.");
            depositAmount.reportValidity();
            return;
        }
        const bonus = depositCents / 100;
        balance = totalCents / 100;
        depositCredited = true;
        balanceLabel.textContent = formatBalance(balance);
        depositConfirm.disabled = true;
        document.getElementById("depositBonusValue").textContent = formatBalance(bonus);
        document.getElementById("depositBalanceValue").textContent = formatBalance(balance);
        depositForm.reset();
        wallet.close();
        depositSuccess.showModal();
    });

    function readWithdrawal() {
        return Number(withdrawal.querySelector("#withdrawalAmount").value.replaceAll(",", "").trim());
    }

    function validateWithdrawal() {
        const value = readWithdrawal();
        const valid = Number.isFinite(value) && value > 0 && value <= config.available;
        withdrawal.querySelector("#withdrawalConfirm").disabled = !valid;
        withdrawal.querySelector("#withdrawalError").textContent = value > config.available ? "Insufficient funds" : "";
        return valid;
    }

    function setWithdrawal(value) {
        withdrawal.querySelector("#withdrawalAmount").value = value.toLocaleString("en-AU", { maximumFractionDigits: 2 });
        validateWithdrawal();
    }

    function resetWithdrawal() {
        setWithdrawal(config.available);
    }

    if (withdrawal) {
        const input = withdrawal.querySelector("#withdrawalAmount");
        input.addEventListener("input", validateWithdrawal);
        input.addEventListener("blur", () => {
            const value = readWithdrawal();
            if (input.value.trim() && Number.isFinite(value) && value >= 0) setWithdrawal(value);
        });
        withdrawal.querySelector("#withdrawalMax").addEventListener("click", resetWithdrawal);
        withdrawal.querySelector(".withdrawal-quick").addEventListener("click", (event) => {
            const button = event.target.closest("button[data-amount]");
            if (button) setWithdrawal(Number(button.dataset.amount));
        });
        withdrawal.addEventListener("submit", (event) => {
            if (!validateWithdrawal()) event.preventDefault();
        });
    }

    function closePlayer() {
        if (!session) return;
        const completed = session.ready;
        clearTimeout(session.startTimer);
        session.controller.abort();
        session.frame.remove();
        session = null;
        screen.hidden = true;
        player = preparePlayer();
        if (document.fullscreenElement === screen) document.exitFullscreen().catch(() => {});
        launch.focus();
        if (!completed) return;
        balance = config.available;
        balanceLabel.textContent = formatBalance(balance);
        if (withdrawal) withdrawalTab.disabled = false;
        else openBlock(0);
    }

    document.getElementById("closePlayer").addEventListener("click", closePlayer);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && session) closePlayer();
    });
    document.addEventListener("fullscreenchange", () => {
        if (!session) return;
        if (document.fullscreenElement === screen) session.fullscreen = true;
        else if (session.fullscreen) closePlayer();
    });

    window.addEventListener("message", (event) => {
        if (!session || event.source !== session.frame.contentWindow) return;
        if (event.data?.type === "dubl-ready" && !session.startRequested) {
            const current = session;
            current.startRequested = true;
            current.startTimer = setTimeout(() => {
                if (session === current) current.frame.contentWindow.postMessage({ type: "dubl-start" }, "*");
            }, Math.max(0, current.revealAt - performance.now()));
        }
        if (event.data?.type === "dubl-started") {
            session.ready = true;
            loader.hidden = true;
            message.hidden = true;
            screen.classList.remove("loading");
            session.frame.classList.remove("waiting");
            session.frame.focus();
        }
        if (event.data?.type === "dubl-close") closePlayer();
        if (event.data?.type === "dubl-error") showError(event.data.message);
    });

    launch?.addEventListener("click", async () => {
        if (session) return;
        const controller = new AbortController();
        const current = session = { frame: player.frame, controller, ready: false, fullscreen: false, revealAt: performance.now() + 1750 };
        const playerLoaded = player.loaded;
        screen.classList.add("loading");
        message.hidden = true;
        loader.hidden = false;
        screen.hidden = false;
        screen.requestFullscreen?.().catch(() => {});
        try {
            const response = await fetch(config.source, { signal: controller.signal });
            if (!response.ok) throw new Error("Не удалось загрузить проект dubl.");
            const recording = new File([await response.blob()], config.name || "recording.dubl");
            await playerLoaded;
            if (session !== current) return;
            current.frame.contentWindow.postMessage({ type: "dubl-open", recording }, "*");
        } catch (error) {
            if (session === current) showError(error.message);
        }
    });
}
export const DESKTOP_SLOTS = {
    "bull-rush": {
        name: "Bull Rush", image: "assets/bullnew.webp", category: "Slots", recording: "bull_rush-portable.dubl",
        loader: { background: "assets/background.webp", logo: "assets/logo.webp" }
    },
    "coin-strike": {
        name: "Coin Strike", image: "assets/coinnew.webp", category: "Hold and Win", recording: "coin_strike-portable.dubl",
        loader: { background: "assets/coin/background.webp", logo: "assets/coin/logo.webp" }
    }
};

export function desktopSlot(settings) {
    return settings.slot === "coin-strike" ? "coin-strike" : "bull-rush";
}

