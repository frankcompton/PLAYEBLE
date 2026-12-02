import { DEFAULT_PROJECT, loadStoredProject, mergeProject, saveStoredProject } from "./project-schema.js";

let project = loadStoredProject() || mergeProject(DEFAULT_PROJECT);
let previewMode = "game";
let saveTimer = null;

const preview = document.getElementById("livePreview");
const status = document.getElementById("saveStatus");
const projectFile = document.getElementById("projectFile");
const assetFields = document.getElementById("assetFields");
const casinoGameFields = document.getElementById("casinoGameFields");

const ASSET_OPTIONS = [
    ["preloader", "Прелоадер"], ["casinoLogo", "Логотип казино"],
    ["gameLogo", "Логотип игры"], ["background", "Фон игры"], ["slotFrame", "Рамка слота"], ["cards", "Visa / Mastercard"],
    ["symbols.s1", "Символ 1"], ["symbols.s2", "Символ 2"], ["symbols.s3", "Символ 3"],
    ["symbols.s4", "Символ 4"], ["symbols.s5", "Символ 5"], ["symbols.s6", "Символ 6"],
    ["symbols.s7", "Символ 7"], ["symbols.coin", "Символ малого выигрыша"], ["symbols.bonus", "Символ джекпота"]
];

renderAssetFields();
renderCasinoGameFields();
fillInputs();
renderPreview();

document.addEventListener("input", (event) => {
    const path = event.target.dataset.path;
    if (!path) return;
    setPath(project, path, event.target.type === "number" ? Number(event.target.value) : event.target.value);
    queueSave();
    renderPreview();
});

document.querySelectorAll("[data-editor-tab]").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll("[data-editor-tab]").forEach((item) => item.classList.toggle("active", item === button));
        document.querySelectorAll("[data-editor-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.editorPanel === button.dataset.editorTab));
    });
});

document.querySelectorAll("[data-preview]").forEach((button) => {
    button.addEventListener("click", () => {
        previewMode = button.dataset.preview;
        document.querySelectorAll("[data-preview]").forEach((item) => item.classList.toggle("active", item === button));
        renderPreview();
    });
});

document.getElementById("openActor").addEventListener("click", () => {
    saveNow();
    window.open(`index.html?project=${Date.now()}`, "_blank", "noopener");
});

document.getElementById("exportProject").addEventListener("click", () => {
    saveNow();
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${slug(project.meta.name) || "playable-project"}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 500);
});

document.getElementById("importProject").addEventListener("click", () => projectFile.click());
projectFile.addEventListener("change", async () => {
    const file = projectFile.files[0];
    if (!file) return;
    try {
        project = mergeProject(JSON.parse(await file.text()));
        saveNow();
        fillInputs();
        renderAssetFields();
        renderCasinoGameFields();
        renderPreview();
    } catch (error) {
        alert("Не удалось прочитать JSON проекта.");
    }
    projectFile.value = "";
});

document.getElementById("fillPushFromBalance").addEventListener("click", () => {
    const amount = new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(project.money.finalBalance);
    const lastFour = String(project.withdrawal.cardNumber).replace(/\D/g, "").slice(-4) || "2994";
    project.notification.message = `Credit of AUD ${amount} to account *${lastFour} on ${project.bank.transactionDate}.`;
    saveAndRefresh();
});

document.getElementById("syncBankBalance").addEventListener("click", () => {
    project.bank.balanceAfter = Number(project.money.finalBalance) || 0;
    saveAndRefresh();
});

document.getElementById("resetProject").addEventListener("click", () => {
    if (!confirm("Сбросить все настройки и загруженные изображения?")) return;
    project = mergeProject(DEFAULT_PROJECT);
    saveAndRefresh(true);
});

function renderAssetFields() {
    assetFields.innerHTML = ASSET_OPTIONS.map(([path, label]) => {
        const src = getPath(project.assets, path);
        return `<div class="assetField"><img src="${escapeAttr(src)}" alt=""><span>${escapeHtml(label)}</span><label>Заменить<input type="file" accept="image/png,image/jpeg,image/webp" data-asset-path="${path}"></label></div>`;
    }).join("");

    assetFields.querySelectorAll("[data-asset-path]").forEach((input) => {
        input.addEventListener("change", () => readAsset(input));
    });
}

function readAsset(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        setPath(project.assets, input.dataset.assetPath, reader.result);
        saveNow();
        renderAssetFields();
        renderPreview();
    };
    reader.readAsDataURL(file);
}

function fillInputs() {
    document.querySelectorAll("[data-path]").forEach((input) => {
        input.value = getPath(project, input.dataset.path) ?? "";
    });
}

function saveAndRefresh(fill = false) {
    saveNow();
    if (fill) fillInputs(); else fillInputs();
    if (fill) renderAssetFields();
    if (fill) renderCasinoGameFields();
    renderPreview();
}

function queueSave() {
    status.textContent = "Сохраняю…";
    status.style.color = "#f2bd61";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 280);
}

function saveNow() {
    clearTimeout(saveTimer);
    saveStoredProject(project);
    status.textContent = "Сохранено локально";
    status.style.color = "#71d99c";
}

function renderPreview() {
    preview.innerHTML = previewMode === "casino" ? casinoPreview() : previewMode === "game" ? gamePreview() : previewMode === "push" ? pushPreview() : bankPreview(previewMode === "bankAfter");
}

function renderCasinoGameFields() {
    casinoGameFields.innerHTML = project.casino.games.map((game, index) => `
        <div class="casinoGameField">
            <label title="Заменить изображение"><img src="${escapeAttr(game.image)}" alt=""><input type="file" accept="image/png,image/jpeg,image/webp" data-casino-game-image="${index}"></label>
            <input type="text" data-path="casino.games.${index}.name" value="${escapeAttr(game.name)}" aria-label="Название игры ${index + 1}">
            <input type="text" data-path="casino.games.${index}.provider" value="${escapeAttr(game.provider)}" aria-label="Провайдер игры ${index + 1}">
        </div>
    `).join("");

    casinoGameFields.querySelectorAll("[data-casino-game-image]").forEach((input) => {
        input.addEventListener("change", () => readCasinoGameImage(input));
    });
}

function readCasinoGameImage(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        project.casino.games[Number(input.dataset.casinoGameImage)].image = reader.result;
        saveNow();
        renderCasinoGameFields();
        renderPreview();
    };
    reader.readAsDataURL(file);
}

function casinoPreview() {
    const theme = project.casino.theme;
    return `<div class="pvCasino" style="--pv-primary:${escapeAttr(theme.primary)};--pv-accent:${escapeAttr(theme.accent)};--pv-surface:${escapeAttr(theme.surface)};background:${escapeAttr(theme.background)}"><header class="pvCasinoHeader"><img src="${escapeAttr(project.assets.casinoLogo)}" alt=""><strong>${money(project.money.startBalance)}</strong></header><div class="pvCasinoScroll"><section class="pvCasinoHero"><small>${escapeHtml(project.casino.hero.eyebrow)}</small><strong>${escapeHtml(project.casino.hero.title)}</strong><span>${escapeHtml(project.casino.hero.subtitle)}</span></section><div class="pvCasinoCategories"><span>TOP</span><span>NEW</span><span>POPULAR</span><span>EXCLUSIVE</span></div><div class="pvCasinoTitle"><strong>TOP GAMES</strong><span>SEE ALL</span></div><div class="pvCasinoGames">${project.casino.games.slice(0, 6).map((game) => `<article class="pvCasinoCard"><img src="${escapeAttr(game.image)}" alt=""><strong>${escapeHtml(game.name)}</strong><span>${escapeHtml(game.provider)}</span></article>`).join("")}</div></div></div>`;
}

function gamePreview() {
    const symbols = Object.values(project.assets.symbols).slice(0, 9);
    return `<div class="pvGame" style="background-image:url('${escapeAttr(project.assets.background)}')"><img class="pvLogo" src="${escapeAttr(project.assets.gameLogo)}" alt=""><div class="pvBalance"><span>BALANCE</span><strong>${money(project.money.finalBalance)}</strong></div><div class="pvReels">${symbols.map((src) => `<img src="${escapeAttr(src)}" alt="">`).join("")}</div><div class="pvButton">SPIN</div></div>`;
}

function pushPreview() {
    return `<div class="pvPushBackdrop" style="background-image:url('${escapeAttr(project.assets.background)}')"></div><div class="pvPush"><div class="pvPushHead"><i>●</i><b>${escapeHtml(project.notification.appName)}</b><span>${escapeHtml(project.notification.time)}</span></div><strong>${escapeHtml(project.notification.sender)}</strong><span>${escapeHtml(project.notification.message)}</span></div>`;
}

function bankPreview(after) {
    const balance = after ? project.bank.balanceAfter : project.bank.balanceBefore;
    return `<div class="pvBank"><div class="pvBankHeader"><i>●</i><span>⚙　⌕　?</span></div><h1>Accounts</h1><section class="pvAccount"><div><strong>${escapeHtml(project.bank.accountName)}</strong><span>${escapeHtml(project.bank.accountNumber)}</span><span>Available<br>Balance</span></div><div><span>•••</span><strong>${money(balance)}</strong><span>${money(balance)}</span></div></section><div class="pvTotal"><span>Total</span><strong>${money(balance)}</strong></div>${after ? `<section class="pvTransaction"><div><strong>${escapeHtml(project.bank.transactionLabel)}</strong><span>${escapeHtml(project.bank.transactionDate)}</span></div><strong>+${money(project.bank.balanceAfter - project.bank.balanceBefore)}</strong></section>` : ""}</div>`;
}

function money(value) {
    return `${escapeHtml(project.money.currency)} ${new Intl.NumberFormat("en-AU", { maximumFractionDigits: 2 }).format(Number(value) || 0)}`;
}

function getPath(object, path) { return path.split(".").reduce((value, key) => value?.[key], object); }
function setPath(object, path, value) { const keys = path.split("."); const last = keys.pop(); const target = keys.reduce((item, key) => item[key] ??= {}, object); target[last] = value; }
function slug(value) { return String(value).toLowerCase().replace(/[^a-z0-9а-я]+/gi, "-").replace(/^-|-$/g, ""); }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }
function escapeAttr(value) { return escapeHtml(value).replace(/`/g, "&#96;"); }
