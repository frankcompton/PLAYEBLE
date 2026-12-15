import { DEFAULT_PROJECT, loadStoredProject, mergeProject, saveStoredProject } from "./project-schema.js?v=__BUILD_VERSION__";
import { buildPwaDocument } from "./pwa-builder.js?v=__BUILD_VERSION__";
import { buildPhoneScenarioDocument } from "./phone-scenario.js?v=__BUILD_VERSION__";
import { buildDesktopScenarioDocument, compactDesktopRecording, DESKTOP_SLOTS, desktopLobbyProject, desktopRecordingStorage, desktopSlot, inspectDesktopRecording } from "./desktop-scenario.js?v=__BUILD_VERSION__";

let project = loadStoredProject() || mergeProject(DEFAULT_PROJECT);
let previewMode = "game";
let scenarioPreviewMode = "game";
let activeWorkspace = "scenario";
let activeScenarioEditor = "scenario";
let pwaViewport = "mobile";
let saveTimer = null;
let cachedPublishKey = "";
let draggedPwaScreenshot = null;
const API_BASE = "/global_constructor/api";

const preview = document.getElementById("livePreview");
const status = document.getElementById("saveStatus");
const projectFile = document.getElementById("projectFile");
const assetFields = document.getElementById("assetFields");
const casinoGameFields = document.getElementById("casinoGameFields");
const pwaScreenshotFields = document.getElementById("pwaScreenshotFields");
const pwaReviewFields = document.getElementById("pwaReviewFields");

const ASSET_OPTIONS = [
    ["assets.preloader", "Прелоадер"], ["assets.casinoLogo", "Логотип казино"],
    ["assets.lockscreen", "Телефон: обои экрана блокировки"],
    ["assets.gameLogo", "Логотип игры"], ["assets.balancePanel", "Панель баланса"],
    ["assets.jackpotsPanel", "Плашки джекпотов"], ["assets.betWinPanel", "Плашка BET / WIN"], ["assets.spinButton", "Круглая кнопка SPIN"],
    ["assets.background", "Фон игры"], ["assets.slotFrame", "Рамка слота"],
    ["assets.frameBackground", "Фон внутри рамки слота"],
    ["assets.bill", "Купюра"], ["assets.cards", "Visa / Mastercard"], ["assets.notificationIcon", "Иконка пуша"],
    ["assets.bankLoading", "Банк: загрузочный экран"], ["assets.bankAccount", "Банк: экран счетов"],
    ["assets.bankBottom", "Банк: закреплённое нижнее меню"],
    ["casino.games.0.image", "Игра: Dogs House"], ["casino.games.1.image", "Игра: Joker's Jewels"],
    ["casino.games.2.image", "Игра: Gates of Olympus"], ["casino.games.3.image", "Игра: Sugar Rush"],
    ["casino.games.4.image", "Игра: Bull Rush"], ["casino.games.5.image", "Игра: Coin Volcano 2"],
    ["casino.games.6.image", "Игра: Wild West Riches"], ["casino.games.7.image", "Игра: Chili Coins XXXL"],
    ["assets.symbols.s1", "Символ 1"], ["assets.symbols.s2", "Символ 2"], ["assets.symbols.s3", "Символ 3"],
    ["assets.symbols.s4", "Символ 4"], ["assets.symbols.s5", "Символ 5"], ["assets.symbols.s6", "Символ 6"],
    ["assets.symbols.s7", "Символ 7"], ["assets.symbols.coin", "Символ малого выигрыша"], ["assets.symbols.bonus", "Символ джекпота"]
];

const BANK_TEMPLATES = {
    "commbank-au": {
        name: "CommBank",
        currencySymbol: "$",
        loading: "assets/bank-loading.webp",
        account: "assets/comm_main.webp",
        bottom: "assets/comm_bot.webp",
        accountBefore: "assets/comm_main.webp",
        accountAfter: "assets/comm_main.webp"
    },
    "anz-au": {
        name: "ANZ",
        currencySymbol: "$",
        loading: "assets/anz_loading.webp",
        account: "assets/anz_before.webp",
        bottom: "assets/anz_bot.webp",
        accountBefore: "assets/anz_before.webp",
        accountAfter: "assets/anz_after.webp"
    },
    "bankofamerica-us": {
        name: "Bank of America",
        currencySymbol: "$",
        loading: "assets/us-loading.png",
        account: "assets/us-guide.png"
    }
};

const SLOT_TEMPLATES = {
    "bull-rush": {
        name: "Bull Rush",
        lobbyCard: "assets/bullnew.webp",
        assets: {
            gameLogo: "assets/logo.webp",
            background: "assets/background.webp",
            slotFrame: "assets/slot-frame.webp",
            frameBackground: "assets/frame-bg.png",
            betWinPanel: "assets/balance2.webp",
            jackpotsPanel: "assets/jackpots.webp",
            spinButton: "assets/spin_btn.webp",
            symbols: {
                s1: "assets/symbols/cherry.webp", s2: "assets/symbols/lemon.webp", s3: "assets/symbols/bar.webp",
                s4: "assets/symbols/grape.webp", s5: "assets/symbols/melon.webp", s6: "assets/symbols/orange.webp",
                s7: "assets/symbols/plum.webp", coin: "assets/symbols/coin.webp", bonus: "assets/symbols/coin2.webp"
            }
        }
    },
    "coin-strike": {
        name: "Coin Strike",
        lobbyCard: "assets/coinnew.webp",
        assets: {
            gameLogo: "assets/coin/logo.webp",
            background: "assets/coin/background.webp",
            slotFrame: "assets/coin/slot-frame.webp",
            frameBackground: "",
            betWinPanel: "assets/coin/balance2.webp",
            jackpotsPanel: "assets/coin/jackpots.webp",
            spinButton: "assets/coin/spin_btn.webp",
            symbols: {
                s1: "assets/coin/cherry.webp", s2: "assets/coin/lemon.webp", s3: "assets/coin/bar.webp",
                s4: "assets/coin/grape.webp", s5: "assets/coin/melon.webp", s6: "assets/coin/orange.webp",
                s7: "assets/coin/plum.webp", coin: "assets/coin/coin.webp", bonus: "assets/coin/coin2.webp"
            }
        }
    }
};

function enforceFixedCasinoCards() {
    if (!project.casino?.games?.length) return;
    project.casino.games[0] = {
        ...project.casino.games[0],
        name: "DOGS HOUSE",
        provider: "Pragmatic Play",
        image: "assets/dog.webp",
        playable: false
    };
}

enforceFixedCasinoCards();
renderAssetFields();
renderCasinoGameFields();
renderPwaEditors();
normalizeFlow();
fillInputs();
renderFlowSummary();
renderBankTemplateControls();
renderScenarioType();
setWorkspace("scenario");

document.addEventListener("input", (event) => {
    const path = event.target.dataset.path;
    if (!path) return;
    setPath(project, path, event.target.type === "number" ? Number(event.target.value) : event.target.value);
    if (path === "bank.template") {
        applyBankTemplate(event.target.value);
        fillInputs();
        renderAssetFields();
        renderBankTemplateControls();
    }
    if (path === "game.template") {
        applySlotTemplate(event.target.value);
        fillInputs();
        renderAssetFields();
        renderCasinoGameFields();
    }
    if (path.startsWith("flow.")) {
        normalizeFlow();
        fillInputs();
        renderFlowSummary();
    }
    if (path === "scenarioType") renderScenarioType();
    if (path === "desktop.slot") {
        const preset = DESKTOP_SLOTS[desktopSlot(project.desktop)];
        const casinoName = project.meta.casinoName;
        if (Object.values(DESKTOP_SLOTS).some(({ name }) => project.meta.name === `${casinoName} / ${name}`)) {
            project.meta.name = `${casinoName} / ${preset.name}`;
            document.getElementById("projectName").value = project.meta.name;
        }
        renderDesktopSettings();
    }
    queueSave();
    renderPreview();
});

document.querySelectorAll("[data-desktop-block]").forEach((input) => {
    input.addEventListener("change", () => {
        project.desktop[input.dataset.desktopBlock] = input.checked;
        queueSave();
    });
});

document.getElementById("desktopRecording").addEventListener("change", async (event) => {
    const input = event.currentTarget;
    const recording = input.files[0];
    if (!recording) return;
    const settings = project.desktop;
    const slot = desktopSlot(settings);
    const output = document.getElementById("desktopRecordingStatus");
    input.disabled = true;
    output.textContent = "Проверяю проект dubl…";
    try {
        await inspectDesktopRecording(recording);
        const key = Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16)).join("-");
        await desktopRecordingStorage("readwrite", (store) => store.put(recording, key));
        (settings.recordings ??= {})[slot] = { id: key, name: recording.name };
        saveNow();
        renderDesktopSettings();
    } catch (error) {
        output.textContent = error.message || "Не удалось прикрепить проект dubl.";
    } finally {
        input.value = "";
        input.disabled = false;
    }
});

document.getElementById("resetDesktopRecording").addEventListener("click", () => {
    delete project.desktop.recordings[desktopSlot(project.desktop)];
    saveNow();
    renderDesktopSettings();
});

document.querySelectorAll("[data-editor-tab]").forEach((button) => {
    button.addEventListener("click", () => {
        activeScenarioEditor = button.dataset.editorTab;
        document.querySelectorAll("[data-editor-tab]").forEach((item) => item.classList.toggle("active", item === button));
        document.querySelectorAll("[data-editor-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.editorPanel === button.dataset.editorTab));
    });
});

document.querySelectorAll(".workspaceSwitcher [data-workspace]").forEach((button) => {
    button.addEventListener("click", () => setWorkspace(button.dataset.workspace));
});

document.querySelectorAll("[data-preview]").forEach((button) => {
    button.addEventListener("click", () => {
        setPreviewMode(button.dataset.preview);
    });
});

document.querySelectorAll("[data-pwa-viewport]").forEach((button) => {
    button.addEventListener("click", () => {
        pwaViewport = button.dataset.pwaViewport;
        document.querySelectorAll("[data-pwa-viewport]").forEach((item) => item.classList.toggle("active", item === button));
        document.getElementById("previewSubtitle").textContent = pwaViewport === "desktop"
            ? "Адаптивный десктопный макет"
            : "Мобильный макет · интерактивная установка";
        renderPreview();
    });
});

document.getElementById("openActor").addEventListener("click", async () => {
    saveNow();
    const popup = window.open("about:blank", "_blank");

    if (!popup) {
        alert("Браузер заблокировал новое окно. Разрешите всплывающие окна для конструктора и попробуйте ещё раз.");
        return;
    }

    popup.document.body.innerHTML = "<p style='font:16px system-ui;padding:24px'>Открываю сценарий…</p>";

    try {
        if (project.scenarioType === "desktop") {
            const snapshot = structuredClone(project);
            const recording = await getDesktopRecording(snapshot.desktop);
            const mediaUrl = URL.createObjectURL(recording);
            try {
                const source = await buildDesktopDocument(snapshot, mediaUrl);
                const actorUrl = URL.createObjectURL(new Blob([source], { type: "text/html" }));
                popup.location.replace(actorUrl);
                const cleanup = setInterval(() => {
                    if (!popup.closed) return;
                    clearInterval(cleanup);
                    URL.revokeObjectURL(actorUrl);
                    URL.revokeObjectURL(mediaUrl);
                }, 1000);
            } catch (error) {
                URL.revokeObjectURL(mediaUrl);
                throw error;
            }
            return;
        }
        if (project.scenarioType === "phone") {
            const source = (await buildScenarioDocument()).replaceAll("__PHONE_SCENARIO_ID__", "preview");
            const url = URL.createObjectURL(new Blob([source], { type: "text/html" }));
            popup.location.replace(url);
            setTimeout(() => URL.revokeObjectURL(url), 60000);
            return;
        }
        // Transfer the current in-memory project to a regular same-host page.
        // This avoids blob: module restrictions in Safari and works even when localStorage is full.
        popup.name = `__PLAYABLE_PROJECT__:${JSON.stringify(project)}`;
        popup.location.replace(await resolveScenarioTemplateUrl());
    } catch (error) {
        popup.close();
        alert(error.message || "Не удалось открыть сценарий.");
    }
});

document.getElementById("buildScenario").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Публикую…";
    saveNow();

    try {
        const snapshot = structuredClone(project);
        const recording = snapshot.scenarioType === "desktop" ? await getDesktopRecording(snapshot.desktop) : null;
        let documentSource;
        let kind = snapshot.scenarioType;
        let rawRecording = null;
        if (recording) {
            const health = await fetch(`${API_BASE}/health`, { cache: "no-store" });
            if (!health.ok) throw new Error("Сервис публикации недоступен.");
            const capabilities = await health.json();
            if (capabilities.desktopRawUpload) {
                rawRecording = recording;
                documentSource = await buildDesktopDocument(snapshot, "./recording.dubl");
            } else {
                kind = "game";
                const portableRecording = recording.size > 72 * 1024 * 1024 ? await compactDesktopRecording(recording) : recording;
                documentSource = await buildDesktopDocument(snapshot, await fileToDataUrl(portableRecording));
            }
        } else {
            documentSource = await buildScenarioDocument();
        }
        const result = await publishScenario(documentSource, snapshot.meta.name, kind, rawRecording);
        showPublishResult(result.url);
    } catch (error) {
        alert(error.message || "Не удалось опубликовать сценарий.");
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
});

document.getElementById("downloadScenario").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Собираю…";
    saveNow();

    try {
        if (project.scenarioType === "desktop") {
            const snapshot = structuredClone(project);
            const recording = await getDesktopRecording(snapshot.desktop);
            downloadHtml(await buildDesktopDocument(snapshot, await fileToDataUrl(recording)), "scenario-desktop.html");
        } else {
            downloadScenarioDocument(await buildScenarioDocument());
        }
    } catch (error) {
        alert(error.message || "Не удалось собрать сценарий.");
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
});

document.getElementById("openPwa").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const originalText = button.textContent;
    const popup = window.open("about:blank", "_blank");

    if (!popup) {
        alert("Браузер заблокировал новое окно. Разрешите всплывающие окна и попробуйте ещё раз.");
        return;
    }

    popup.document.body.innerHTML = "<p style='font:16px system-ui;padding:24px'>Собираю предпросмотр PWA…</p>";
    button.disabled = true;
    button.textContent = "Открываю…";
    saveNow();

    try {
        const portablePwa = await inlineProjectAssets(structuredClone(project.pwa));
        const url = URL.createObjectURL(new Blob([buildPwaDocument(portablePwa)], { type: "text/html" }));
        popup.location.replace(url);
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
        popup.close();
        alert(error.message || "Не удалось открыть предпросмотр PWA.");
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
});

document.getElementById("publishPwa").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Публикую…";
    saveNow();

    try {
        const portablePwa = await inlineProjectAssets(structuredClone(project.pwa));
        const result = await publishScenario(buildPwaDocument(portablePwa), `${project.pwa.appName}-pwa`, "pwa");
        showPublishResult(result.url);
    } catch (error) {
        alert(error.message || "Не удалось опубликовать PWA.");
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
});

document.getElementById("downloadPwa").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Собираю…";
    saveNow();

    try {
        const portablePwa = await inlineProjectAssets(structuredClone(project.pwa));
        downloadHtml(buildPwaDocument(portablePwa), `${slug(project.pwa.appName) || "app"}-pwa.html`);
    } catch (error) {
        alert(error.message || "Не удалось собрать PWA.");
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
});

const pwaLogoInput = document.getElementById("pwaLogoInput");
const pwaLogoDropZone = document.getElementById("pwaLogoDropZone");
pwaLogoInput.addEventListener("change", async () => {
    await setPwaLogo(pwaLogoInput.files[0]);
    pwaLogoInput.value = "";
});
["dragenter", "dragover"].forEach((eventName) => pwaLogoDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    pwaLogoDropZone.classList.add("is-dragover");
}));
["dragleave", "drop"].forEach((eventName) => pwaLogoDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    pwaLogoDropZone.classList.remove("is-dragover");
}));
pwaLogoDropZone.addEventListener("drop", async (event) => {
    await setPwaLogo(event.dataTransfer.files[0]);
});

async function setPwaLogo(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
        alert("Для логотипа выбери изображение PNG, WebP или JPG.");
        return;
    }
    project.pwa.logo = await fileToDataUrl(file);
    saveNow();
    renderPwaEditors();
    renderPreview();
}

const pwaScreenshotInput = document.getElementById("pwaScreenshotInput");
const pwaDropZone = document.getElementById("pwaDropZone");
pwaScreenshotInput.addEventListener("change", async () => {
    await addPwaScreenshots(pwaScreenshotInput.files);
    pwaScreenshotInput.value = "";
});
["dragenter", "dragover"].forEach((eventName) => pwaDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    pwaDropZone.classList.add("is-dragover");
}));
["dragleave", "drop"].forEach((eventName) => pwaDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    pwaDropZone.classList.remove("is-dragover");
}));
pwaDropZone.addEventListener("drop", async (event) => {
    await addPwaScreenshots(event.dataTransfer.files);
});

document.getElementById("addPwaReview").addEventListener("click", () => {
    project.pwa.reviews.push({ name: "Новый пользователь", date: "Сегодня", rating: 5, text: "Текст комментария", reply: "" });
    saveNow();
    renderPwaEditors();
    renderPreview();
});

document.getElementById("copyPublishLink").addEventListener("click", async () => {
    const link = document.getElementById("publishResultLink").href;
    try {
        await navigator.clipboard.writeText(link);
        document.getElementById("copyPublishLink").textContent = "Скопировано";
    } catch {
        window.prompt("Скопируйте ссылку:", link);
    }
});

document.getElementById("closePublishResult").addEventListener("click", () => {
    document.getElementById("publishResult").hidden = true;
});

document.getElementById("refreshAdmin").addEventListener("click", loadAdminScenarios);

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
        normalizeFlow();
        saveNow();
        fillInputs();
        renderFlowSummary();
        renderBankTemplateControls();
        renderAssetFields();
        renderCasinoGameFields();
        renderPwaEditors();
        renderScenarioType();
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
    if (!confirm("Восстановить исходный шаблон? Все изменённые настройки и загруженные изображения будут сброшены.")) return;
    project = mergeProject(DEFAULT_PROJECT);
    saveAndRefresh(true);
});

window.setInterval(() => {
    if (activeWorkspace === "admin" && cachedPublishKey) loadAdminScenarios();
}, 3500);

function renderAssetFields() {
    assetFields.innerHTML = ASSET_OPTIONS.map(([path, label]) => {
        const src = getPath(project, path);
        return `<div class="assetField"><img src="${escapeAttr(src)}" alt=""><span><b>${escapeHtml(label)}</b><small data-asset-meta="${path}">Определяю размер…</small></span><label>Заменить<input type="file" accept="image/png,image/jpeg,image/webp" data-asset-path="${path}"></label></div>`;
    }).join("");

    assetFields.querySelectorAll("[data-asset-path]").forEach((input) => {
        input.addEventListener("change", () => readAsset(input));
    });
    renderAssetMetadata();
}

function renderAssetMetadata() {
    ASSET_OPTIONS.forEach(([path]) => {
        const recommendedSource = getPath(DEFAULT_PROJECT, path);
        const metadata = assetFields.querySelector(`[data-asset-meta="${path}"]`);
        if (!metadata || !recommendedSource) return;
        const image = new Image();
        image.onload = () => {
            metadata.textContent = `${image.naturalWidth} × ${image.naturalHeight} px · ${imageFormat(recommendedSource)}`;
        };
        image.onerror = () => { metadata.textContent = imageFormat(recommendedSource); };
        image.src = recommendedSource;
    });
}

function readAsset(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        setPath(project, input.dataset.assetPath, reader.result);
        saveNow();
        renderAssetFields();
        renderPreview();
    };
    reader.readAsDataURL(file);
}

async function buildScenarioDocument() {
    if (project.scenarioType === "phone") {
        const portableProject = await inlineProjectAssets(structuredClone(project));
        return buildPhoneScenarioDocument(portableProject);
    }
    const template = await loadScenarioTemplate();
    const portableProject = await inlineProjectAssets(structuredClone(project));
    const serialized = JSON.stringify(portableProject).replace(/</g, "\\u003c");
    const bootstrap = `<script>window.__PLAYABLE_PROJECT__=${serialized};<\/script>`;
    return template.replace("</head>", `${bootstrap}\n</head>`);
}

async function getDesktopRecording(settings) {
    const slot = desktopSlot(settings);
    const custom = settings.recordings?.[slot];
    if (custom?.id) {
        const recording = await desktopRecordingStorage("readonly", (store) => store.get(custom.id));
        if (!recording) throw new Error("Загрузите свой .dubl на этом компьютере или верните готовый проект.");
        return recording;
    }
    const preset = DESKTOP_SLOTS[slot];
    const response = await fetch(new URL(`/desktop-presets/${preset.recording}`, import.meta.url));
    if (!response.ok) throw new Error(`Готовый проект ${preset.name} недоступен. Можно загрузить переносимый .dubl вручную.`);
    const recording = new File([await response.blob()], preset.recording);
    await inspectDesktopRecording(recording);
    return recording;
}

async function buildDesktopDocument(value, mediaSource) {
    const playerUrl = new URL("./dubl-player.html", import.meta.url);
    playerUrl.search = new URL(import.meta.url).search;
    const [playerResponse, portableProject] = await Promise.all([
        fetch(playerUrl),
        inlineProjectAssets(desktopLobbyProject(value))
    ]);
    if (!playerResponse.ok) throw new Error("Не удалось загрузить браузерный плеер dubl.");
    return buildDesktopScenarioDocument(portableProject, { player: await playerResponse.text(), source: mediaSource });
}

async function publishScenario(documentSource, publicationName = project.meta.name, kind = "game", recording = null) {
    let publishKey = cachedPublishKey;

    if (!publishKey) {
        publishKey = window.prompt("Введите ключ публикации. Он запрашивается только при первой публикации на этом устройстве.", "")?.trim() || "";
    }

    if (!publishKey) throw new Error("Публикация отменена: не указан ключ публикации.");

    const metadata = JSON.stringify({ name: publicationName, html: documentSource, kind });
    if (new Blob([metadata, recording || ""]).size + (recording ? 4 : 0) > 100 * 1024 * 1024) {
        throw new Error("Сценарий превышает лимит публикации 100 МБ.");
    }
    let body = metadata;
    if (recording) {
        const header = new TextEncoder().encode(metadata);
        const size = new DataView(new ArrayBuffer(4));
        size.setUint32(0, header.length, true);
        body = new Blob([size.buffer, header, recording]);
    }
    const response = await fetch(`${API_BASE}/publish`, {
        method: "POST",
        headers: {
            "Content-Type": recording ? "application/x-playable-desktop" : "application/json",
            "X-Publish-Key": publishKey
        },
        body
    });

    let result = {};
    try {
        result = await response.json();
    } catch {
        // A proxy/server error may return HTML rather than JSON.
    }

    if (!response.ok) {
        if (response.status === 401) cachedPublishKey = "";
        throw new Error(result.error || `Сервер публикации ответил с ошибкой ${response.status}.`);
    }

    if (!result.url) throw new Error("Сервер не вернул ссылку на сценарий.");
    cachedPublishKey = publishKey;
    return result;
}

function renderScenarioType() {
    const isPhone = project.scenarioType === "phone";
    const isDesktop = project.scenarioType === "desktop";
    document.getElementById("gameFlowFields").hidden = isPhone || isDesktop;
    document.getElementById("phoneFlowInfo").hidden = !isPhone;
    document.getElementById("desktopFlowFields").hidden = !isDesktop;
    document.querySelectorAll("[data-mobile-game]").forEach((field) => field.hidden = isDesktop);
    document.getElementById("casinoCardHint").textContent = isDesktop
        ? "Карточка запуска меняется вместе со слотом во вкладке «Сценарий»."
        : "Пятая карточка открывает основной слот. Её изображение и подписи можно заменить.";
    const casinoButton = document.querySelector('[data-preview="casino"]');
    const gameButton = document.querySelector('[data-preview="game"]');
    casinoButton.hidden = isPhone;
    gameButton.hidden = isDesktop;
    document.querySelectorAll('[data-preview="push"], [data-preview="bankBefore"], [data-preview="bankAfter"]').forEach((button) => {
        button.hidden = isDesktop;
    });
    gameButton.textContent = isPhone ? "Экран блокировки" : "Игра";
    if (isPhone && previewMode === "casino") previewMode = scenarioPreviewMode = "game";
    if (isDesktop) {
        scenarioPreviewMode = "casino";
        if (activeWorkspace === "scenario") previewMode = "casino";
        renderDesktopSettings();
    }
    document.querySelectorAll("[data-preview]").forEach((button) => button.classList.toggle("active", button.dataset.preview === previewMode));
    renderPreview();
}

function renderDesktopSettings() {
    const slot = desktopSlot(project.desktop);
    document.querySelector('[data-path="desktop.slot"]').value = slot;
    document.querySelectorAll("[data-desktop-block]").forEach((input) => {
        input.checked = !!project.desktop[input.dataset.desktopBlock];
    });
    const recording = project.desktop.recordings?.[slot];
    document.getElementById("resetDesktopRecording").hidden = !recording;
    document.getElementById("desktopRecordingStatus").textContent = recording?.name ||
        `Готовый проект · ${DESKTOP_SLOTS[slot].name}`;
}

async function ensurePublishKey() {
    if (cachedPublishKey) return cachedPublishKey;
    cachedPublishKey = window.prompt("Введите ключ публикации для доступа к серверу.", "")?.trim() || "";
    if (!cachedPublishKey) throw new Error("Не указан ключ публикации.");
    return cachedPublishKey;
}

async function apiRequest(path, options = {}) {
    const key = await ensurePublishKey();
    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: { "X-Publish-Key": key, ...(options.headers || {}) }
    });
    let data = {};
    try { data = await response.json(); } catch {}
    if (!response.ok) {
        if (response.status === 401) cachedPublishKey = "";
        throw new Error(data.error || `Ошибка сервера ${response.status}`);
    }
    return data;
}

async function loadAdminScenarios() {
    const list = document.getElementById("adminScenarioList");
    list.innerHTML = '<div class="adminEmpty">Загружаю список…</div>';
    try {
        const data = await apiRequest("/scenarios");
        renderAdminScenarios(data.scenarios || []);
    } catch (error) {
        list.innerHTML = `<div class="adminEmpty">${escapeHtml(error.message || "Не удалось загрузить список.")}</div>`;
    }
}

function renderAdminScenarios(scenarios) {
    const summary = document.getElementById("adminSummary");
    const phones = scenarios.filter((item) => item.kind === "phone");
    const ready = phones.filter((item) => item.online).length;
    summary.innerHTML = `<div class="adminMetric"><strong>${scenarios.length}</strong><span>Всего публикаций</span></div><div class="adminMetric"><strong>${phones.length}</strong><span>Телефонных сценариев</span></div><div class="adminMetric"><strong>${ready}</strong><span>Телефонов онлайн</span></div>`;
    const list = document.getElementById("adminScenarioList");
    if (!scenarios.length) { list.innerHTML = '<div class="adminEmpty">Пока нет опубликованных сценариев.</div>'; return; }
    list.innerHTML = scenarios.map((item) => {
        const stateClass = item.online ? (item.clientStatus === "ready" ? "is-ready" : "is-live") : "";
        const stateText = item.kind !== "phone" ? "Опубликован" : item.online ? statusLabel(item.clientStatus) : "Телефон не подключён";
        const controls = item.kind === "phone" ? `<button class="trigger" data-admin-command="push" data-scenario-id="${escapeAttr(item.id)}">Показать пуш</button><button data-admin-command="reset" data-scenario-id="${escapeAttr(item.id)}">Сбросить</button>` : "";
        const kindLabel = { desktop: "Сценарий ПК", phone: "Телефонный сценарий", pwa: "PWA-макет", legacy: "Ранее опубликованный" }[item.kind] || "Игровой сценарий";
        return `<article class="adminScenario"><div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(kindLabel)} · ${escapeHtml(formatAdminDate(item.createdAt))}</p></div><div><div class="adminState ${stateClass}"><i></i><span>${escapeHtml(stateText)}</span></div><a href="${escapeAttr(item.url)}" target="_blank" rel="noopener">${escapeHtml(item.url)}</a></div><div class="adminActions"><a href="${escapeAttr(item.url)}" target="_blank" rel="noopener">Открыть</a><button type="button" data-admin-rename data-scenario-id="${escapeAttr(item.id)}">Переименовать</button>${controls}<button class="danger" data-admin-delete data-scenario-id="${escapeAttr(item.id)}" data-scenario-name="${escapeAttr(item.name)}">Удалить</button></div></article>`;
    }).join("");
    list.querySelectorAll("[data-admin-command]").forEach((button) => button.addEventListener("click", () => sendAdminCommand(button)));
    list.querySelectorAll("[data-admin-delete]").forEach((button) => button.addEventListener("click", () => deleteAdminScenario(button)));
    list.querySelectorAll("[data-admin-rename]").forEach((button) => button.addEventListener("click", () => renameAdminScenario(button)));
}

async function renameAdminScenario(button) {
    const row = button.closest(".adminScenario");
    const heading = row.querySelector("h3");
    const name = window.prompt("Название в администрировании (ссылка останется прежней)", heading.textContent)?.trim();
    if (name == null || name === heading.textContent) return;
    if (!name || [...name].length > 120) {
        alert("Введите название от 1 до 120 символов.");
        return;
    }
    const deleteButton = row.querySelector("[data-admin-delete]");
    button.disabled = true;
    deleteButton.disabled = true;
    try {
        const result = await apiRequest(`/scenarios/${encodeURIComponent(button.dataset.scenarioId)}/rename`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name })
        });
        heading.textContent = result.name;
        deleteButton.dataset.scenarioName = result.name;
    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
        deleteButton.disabled = false;
    }
}

async function deleteAdminScenario(button) {
    const name = button.dataset.scenarioName || button.dataset.scenarioId;
    if (!window.confirm(`Удалить сценарий «${name}»? Ссылка перестанет работать, восстановить публикацию будет нельзя.`)) return;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Удаляю…";
    try {
        await apiRequest(`/scenarios/${encodeURIComponent(button.dataset.scenarioId)}`, { method: "DELETE" });
        await loadAdminScenarios();
    } catch (error) {
        alert(error.message);
        button.disabled = false;
        button.textContent = text;
    }
}

async function sendAdminCommand(button) {
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Отправляю…";
    try {
        await apiRequest(`/scenarios/${encodeURIComponent(button.dataset.scenarioId)}/command`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: button.dataset.adminCommand }) });
        setTimeout(loadAdminScenarios, 350);
    } catch (error) { alert(error.message); }
    finally { button.disabled = false; button.textContent = text; }
}

function statusLabel(status) {
    return ({ ready: "Телефон готов", "push-visible": "Пуш показан", "bank-loading": "Открывается банк", "bank-open": "Банк открыт" })[status] || "Телефон подключён";
}

function formatAdminDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "дата неизвестна" : date.toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" });
}

function downloadScenarioDocument(documentSource) {
    downloadHtml(documentSource, `${slug(project.meta.name) || "playable"}-scenario.html`);
}

function downloadHtml(documentSource, filename) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([documentSource], { type: "text/html" }));
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function showPublishResult(url) {
    const result = document.getElementById("publishResult");
    const link = document.getElementById("publishResultLink");
    const copyButton = document.getElementById("copyPublishLink");
    link.href = url;
    link.textContent = url;
    copyButton.textContent = "Скопировать ссылку";
    result.hidden = false;
}

async function loadScenarioTemplate() {
    const candidates = ["scenario-template.html", "dist/scenario-template.html"];

    for (const candidate of candidates) {
        try {
            const response = await fetch(candidate, { cache: "no-store" });
            if (response.ok) return response.text();
        } catch {
            // Try the next location (deployed constructor or local dev build).
        }
    }

    throw new Error("Шаблон сценария не найден. Выполните npm run build:constructor и обновите страницу.");
}

async function inlineProjectAssets(value) {
    const cache = new Map();

    async function visit(node) {
        if (Array.isArray(node)) {
            return Promise.all(node.map(visit));
        }

        if (node && typeof node === "object") {
            const output = {};
            for (const [key, child] of Object.entries(node)) output[key] = await visit(child);
            return output;
        }

        if (typeof node !== "string" || !/^assets\//i.test(node)) return node;
        if (!cache.has(node)) cache.set(node, assetToDataUrl(node));
        return cache.get(node);
    }

    return visit(value);
}

async function assetToDataUrl(source) {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`Не удалось загрузить ассет: ${source}`);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(`Не удалось встроить ассет: ${source}`));
        reader.readAsDataURL(blob);
    });
}

function fillInputs() {
    document.querySelectorAll("[data-path]").forEach((input) => {
        input.value = getPath(project, input.dataset.path) ?? "";
    });
}

function normalizeFlow() {
    project.flow ||= mergeProject(DEFAULT_PROJECT).flow;
    if (project.flow.entry === "game" && project.flow.afterWin === "casino") {
        project.flow.afterWin = "withdraw";
    }
}

function applyBankTemplate(templateId) {
    const template = BANK_TEMPLATES[templateId];
    if (!template) return;
    project.bank.name = template.name;
    project.bank.currencySymbol = template.currencySymbol;
    project.assets.bankLoading = template.loading;
    project.assets.bankAccount = template.account;
    project.assets.bankBottom = template.bottom || "";
    project.assets.bankAccountBefore = template.accountBefore || template.account;
    project.assets.bankAccountAfter = template.accountAfter || template.account;
}

function applySlotTemplate(templateId) {
    const template = SLOT_TEMPLATES[templateId];
    if (!template) return;

    project.game ||= {};
    project.game.template = templateId;
    project.meta.gameName = template.name;
    project.assets.gameLogo = template.assets.gameLogo;
    project.assets.background = template.assets.background;
    project.assets.slotFrame = template.assets.slotFrame;
    project.assets.frameBackground = template.assets.frameBackground;
    project.assets.betWinPanel = template.assets.betWinPanel;
    project.assets.jackpotsPanel = template.assets.jackpotsPanel;
    project.assets.spinButton = template.assets.spinButton;
    project.assets.symbols = { ...template.assets.symbols };

    enforceFixedCasinoCards();

    if (project.casino?.games?.[4]) {
        project.casino.games[4].name = template.name.toUpperCase();
        project.casino.games[4].provider = "PLAY NOW";
        project.casino.games[4].image = template.lobbyCard;
        project.casino.games[4].playable = true;
    }
}

function renderBankTemplateControls() {
    const creditCardField = document.getElementById("bankCreditCardField");
    if (creditCardField) {
        creditCardField.classList.toggle("is-hidden", project.bank.template !== "bankofamerica-us");
    }
}

function renderFlowSummary() {
    const summary = document.getElementById("flowSummary");
    const withdrawField = document.getElementById("withdrawActionField");
    if (!summary || !withdrawField) return;

    const entry = project.flow.entry === "casino" ? "Лобби казино" : "Игра";
    const afterWin = project.flow.afterWin === "casino"
        ? "лобби и баланс"
        : project.flow.afterWin === "push"
            ? "пуш"
            : "кнопка WITHDRAW";
    const withdraw = project.flow.withdrawAction === "push" ? "пуш" : "экран вывода → пуш";
    const push = project.flow.pushAction === "bank" ? "банк" : "финал";
    const usesWithdrawAction = project.flow.afterWin !== "push";

    withdrawField.classList.toggle("is-hidden", !usesWithdrawAction);
    summary.innerHTML = `<strong>Итоговый маршрут:</strong><br>${entry} → 3 спина → ${afterWin}${usesWithdrawAction ? ` → ${withdraw}` : ""} → ${push}`;
}

function saveAndRefresh(fill = false) {
    normalizeFlow();
    saveNow();
    if (fill) fillInputs(); else fillInputs();
    if (fill) renderAssetFields();
    if (fill) renderCasinoGameFields();
    if (fill) renderPwaEditors();
    renderFlowSummary();
    renderBankTemplateControls();
    renderScenarioType();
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
    try {
        saveStoredProject(project);
        status.textContent = "Сохранено локально";
        status.style.color = "#71d99c";
    } catch (error) {
        console.warn("Could not persist constructor project", error);
        status.textContent = "Открытие доступно · хранилище заполнено";
        status.style.color = "#f2bd61";
    }
}

function renderPreview() {
    const frame = document.querySelector(".phoneFrame");
    const viewportToggle = document.getElementById("pwaViewportToggle");
    const isPwa = activeWorkspace === "pwa";
    const desktopLobby = activeWorkspace === "scenario" && project.scenarioType === "desktop" && previewMode === "casino";
    frame.classList.toggle("pwa-desktop", (isPwa && pwaViewport === "desktop") || desktopLobby);
    viewportToggle.hidden = !isPwa;
    if (activeWorkspace === "scenario") {
        document.getElementById("previewSubtitle").textContent = desktopLobby ? "Лобби ПК" : "390 × 844 · интерактивные данные";
    }

    if (isPwa) {
        preview.innerHTML = '<iframe class="pwaPreviewFrame" title="PWA preview"></iframe>';
        preview.querySelector("iframe").srcdoc = buildPwaDocument(project.pwa);
        return;
    }

    if (desktopLobby) {
        preview.innerHTML = '<iframe class="pwaPreviewFrame" title="Лобби ПК" sandbox></iframe>';
        preview.querySelector("iframe").srcdoc = buildDesktopScenarioDocument(desktopLobbyProject(project), {
            preview: true,
            assetBase: document.baseURI
        });
        return;
    }

    preview.innerHTML = previewMode === "casino" ? casinoPreview() : previewMode === "game" ? (project.scenarioType === "phone" ? desktopPreview() : gamePreview()) : previewMode === "push" ? pushPreview() : bankPreview(previewMode === "bankAfter");
}

function setPreviewMode(mode) {
    if (activeWorkspace !== "scenario") return;
    previewMode = mode;
    scenarioPreviewMode = mode;
    document.querySelectorAll("[data-preview]").forEach((item) => item.classList.toggle("active", item.dataset.preview === mode));
    renderPreview();
}

function setWorkspace(workspace) {
    activeWorkspace = ["pwa", "admin"].includes(workspace) ? workspace : "scenario";
    document.body.dataset.workspace = activeWorkspace;
    document.querySelectorAll(".workspaceSwitcher [data-workspace]").forEach((item) => item.classList.toggle("active", item.dataset.workspace === activeWorkspace));
    document.querySelectorAll(".scenarioAction").forEach((item) => { item.hidden = activeWorkspace !== "scenario"; });
    document.querySelectorAll(".pwaAction").forEach((item) => { item.hidden = activeWorkspace !== "pwa"; });
    document.getElementById("adminWorkspace").hidden = activeWorkspace !== "admin";
    if (activeWorkspace === "admin") { loadAdminScenarios(); return; }

    const isPwa = activeWorkspace === "pwa";
    document.getElementById("previewTitle").textContent = isPwa ? "Предпросмотр PWA" : "Предпросмотр сценария";
    document.getElementById("previewSubtitle").textContent = isPwa
        ? (pwaViewport === "desktop" ? "Адаптивный десктопный макет" : "Мобильный макет · интерактивная установка")
        : "390 × 844 · интерактивные данные";

    document.querySelectorAll("[data-editor-panel]").forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.editorPanel === (isPwa ? "pwa" : activeScenarioEditor));
    });
    document.querySelectorAll("[data-editor-tab]").forEach((item) => item.classList.toggle("active", item.dataset.editorTab === activeScenarioEditor));

    previewMode = isPwa ? "pwa" : scenarioPreviewMode;
    document.querySelectorAll("[data-preview]").forEach((item) => item.classList.toggle("active", item.dataset.preview === previewMode));
    renderPreview();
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

function renderPwaEditors() {
    document.getElementById("pwaLogoPreview").src = project.pwa.logo;
    renderPwaScreenshotFields();
    renderPwaReviewFields();
}

function renderPwaScreenshotFields() {
    pwaScreenshotFields.innerHTML = project.pwa.screenshots.map((source, index) => `
        <div class="pwaShotEditor" draggable="true" data-pwa-shot="${index}">
            <img src="${escapeAttr(source)}" alt="Скриншот ${index + 1}">
            <span>⋮⋮ ${index + 1}</span>
            <button type="button" data-remove-pwa-shot="${index}" ${project.pwa.screenshots.length <= 3 ? "disabled" : ""} aria-label="Удалить">×</button>
        </div>
    `).join("");

    pwaScreenshotFields.querySelectorAll("[data-remove-pwa-shot]").forEach((button) => {
        button.addEventListener("click", () => {
            if (project.pwa.screenshots.length <= 3) return;
            project.pwa.screenshots.splice(Number(button.dataset.removePwaShot), 1);
            saveNow();
            renderPwaScreenshotFields();
            renderPreview();
        });
    });

    pwaScreenshotFields.querySelectorAll("[data-pwa-shot]").forEach((card) => {
        card.addEventListener("dragstart", () => {
            draggedPwaScreenshot = Number(card.dataset.pwaShot);
            card.classList.add("is-dragging");
        });
        card.addEventListener("dragend", () => {
            draggedPwaScreenshot = null;
            card.classList.remove("is-dragging");
        });
        card.addEventListener("dragover", (event) => event.preventDefault());
        card.addEventListener("drop", (event) => {
            event.preventDefault();
            const targetIndex = Number(card.dataset.pwaShot);
            if (draggedPwaScreenshot === null || draggedPwaScreenshot === targetIndex) return;
            const [moved] = project.pwa.screenshots.splice(draggedPwaScreenshot, 1);
            project.pwa.screenshots.splice(targetIndex, 0, moved);
            draggedPwaScreenshot = null;
            saveNow();
            renderPwaScreenshotFields();
            renderPreview();
        });
    });
}

function renderPwaReviewFields() {
    pwaReviewFields.innerHTML = project.pwa.reviews.map((review, index) => `
        <div class="pwaReviewEditor">
            <div class="pwaReviewEditorHeader">
                <input data-path="pwa.reviews.${index}.name" value="${escapeAttr(review.name)}" aria-label="Имя автора">
                <input data-path="pwa.reviews.${index}.rating" value="${escapeAttr(review.rating)}" type="number" min="1" max="5" aria-label="Рейтинг">
                <button type="button" data-remove-pwa-review="${index}" aria-label="Удалить">×</button>
            </div>
            <input data-path="pwa.reviews.${index}.date" value="${escapeAttr(review.date)}" aria-label="Дата">
            <textarea data-path="pwa.reviews.${index}.text" rows="3" aria-label="Комментарий">${escapeHtml(review.text)}</textarea>
            <textarea data-path="pwa.reviews.${index}.reply" rows="2" aria-label="Ответ разработчика" placeholder="Ответ разработчика">${escapeHtml(review.reply)}</textarea>
        </div>
    `).join("");

    pwaReviewFields.querySelectorAll("[data-remove-pwa-review]").forEach((button) => {
        button.addEventListener("click", () => {
            project.pwa.reviews.splice(Number(button.dataset.removePwaReview), 1);
            saveNow();
            renderPwaReviewFields();
            renderPreview();
        });
    });
}

async function addPwaScreenshots(files) {
    const images = Array.from(files || []).filter((file) => file.type.startsWith("image/"));
    if (!images.length) return;
    project.pwa.screenshots.push(...await Promise.all(images.map(fileToDataUrl)));
    saveNow();
    renderPwaScreenshotFields();
    renderPreview();
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(`Не удалось прочитать файл ${file.name}.`));
        reader.readAsDataURL(file);
    });
}

function casinoPreview() {
    const theme = project.casino.theme;
    return `<div class="pvCasino" style="--pv-primary:${escapeAttr(theme.primary)};--pv-accent:${escapeAttr(theme.accent)};--pv-surface:${escapeAttr(theme.surface)};background:${escapeAttr(theme.background)}"><header class="pvCasinoHeader"><span class="pvCasinoMenu">☰</span><img src="${escapeAttr(project.assets.casinoLogo)}" alt=""><strong><small>BALANCE</small>${money(project.money.startBalance)}</strong></header><div class="pvCasinoScroll"><section class="pvCasinoHero" style="background-image:linear-gradient(90deg,rgba(20,11,12,.98),rgba(58,12,16,.91) 53%,rgba(103,23,22,.24)),url('${escapeAttr(project.assets.background)}')"><div><small>${escapeHtml(project.casino.hero.eyebrow)}</small><strong>${escapeHtml(project.casino.hero.title)}</strong><span>${escapeHtml(project.casino.hero.subtitle)}</span><button>${escapeHtml(project.casino.hero.button)}</button></div><img class="pvHeroCoin pvHeroCoinOne" src="${escapeAttr(project.assets.symbols.coin)}" alt=""><img class="pvHeroCoin pvHeroCoinTwo" src="${escapeAttr(project.assets.symbols.bonus)}" alt=""></section><div class="pvCasinoCategories"><span>TOP</span><span>NEW</span><span>POPULAR</span><span>EXCLUSIVE</span></div><div class="pvCasinoTitle"><strong>TOP GAMES</strong><span>SEE ALL</span></div><div class="pvCasinoGames">${project.casino.games.slice(0, 6).map((game) => `<article class="pvCasinoCard"><img src="${escapeAttr(game.image)}" alt=""><strong>${escapeHtml(game.name)}</strong><span>${escapeHtml(game.provider)}</span></article>`).join("")}</div></div></div>`;
}

function gamePreview() {
    const symbols = Object.values(project.assets.symbols).slice(0, 9);
    const frameBackground = project.assets.frameBackground ? `background-image:url('${escapeAttr(project.assets.frameBackground)}')` : "";
    return `<div class="pvGame pvGame-${escapeAttr(project.game?.template || "bull-rush")}" style="background-image:url('${escapeAttr(project.assets.background)}')"><div class="pvJackpots"><img src="${escapeAttr(project.assets.jackpotsPanel)}" alt=""><b>${preciseMoney(project.money.grandJackpot)}</b><b>${preciseMoney(project.money.majorJackpot)}</b><b>${preciseMoney(project.money.minorJackpot)}</b></div><img class="pvLogo" src="${escapeAttr(project.assets.gameLogo)}" alt=""><div class="pvReels" style="${frameBackground}"><img class="pvSlotFrame" src="${escapeAttr(project.assets.slotFrame)}" alt="">${symbols.map((src) => `<img src="${escapeAttr(src)}" alt="">`).join("")}</div><div class="pvBetWin"><div><img src="${escapeAttr(project.assets.betWinPanel)}" alt=""><span>BET</span><strong>${preciseMoney(project.money.bet)}</strong></div><div><img src="${escapeAttr(project.assets.betWinPanel)}" alt=""><span>WIN</span><strong>${preciseMoney(0)}</strong></div></div><button class="pvSpinButton" type="button"><img src="${escapeAttr(project.assets.spinButton)}" alt=""></button></div>`;
}

async function resolveScenarioTemplateUrl() {
    const candidates = ["scenario-template.html", "dist/scenario-template.html"];

    for (const candidate of candidates) {
        const url = new URL(candidate, window.location.href);
        url.searchParams.set("preview", Date.now());
        try {
            const response = await fetch(url, { method: "HEAD", cache: "no-store" });
            if (response.ok) return url.href;
        } catch {
            // Try the next local/deployed location.
        }
    }

    throw new Error("Страница сценария не найдена. Обновите конструктор и попробуйте ещё раз.");
}

function pushPreview() {
    const backdrop = project.scenarioType === "phone" ? project.assets.lockscreen : project.assets.background;
    return `<div class="pvPushBackdrop" style="background-image:url('${escapeAttr(backdrop)}')"></div><div class="pvPush"><div class="pvPushHead"><img src="${escapeAttr(project.assets.notificationIcon)}" alt=""><b>${escapeHtml(project.notification.appName)}</b><span>${escapeHtml(project.notification.time)}</span></div><strong>${escapeHtml(project.notification.sender)}</strong><span>${escapeHtml(project.notification.message)}</span></div>`;
}

function desktopPreview() {
    return `<div class="pvLockscreen" style="background-image:url('${escapeAttr(project.assets.lockscreen)}')"><svg class="pvLockIcon" viewBox="0 0 24 32" aria-hidden="true"><path d="M6.5 13V8.2C6.5 4.8 8.7 2.5 12 2.5s5.5 2.3 5.5 5.7V13"/><rect x="3.5" y="12" width="17" height="16" rx="3"/></svg><span class="pvLockDate">Monday, July 3</span><strong class="pvLockTime">14:58</strong><i class="pvLockAction"><svg viewBox="0 0 32 32"><path d="M10.5 4.5h11l-1.2 5.2-2.7 3.1v12.7a2.1 2.1 0 0 1-2.1 2.1h-1a2.1 2.1 0 0 1-2.1-2.1V12.8L9.7 9.7l.8-5.2ZM10 9.7h10M13.5 15.5h3"/></svg></i><i class="pvLockAction pvLockCamera"><svg viewBox="0 0 32 32"><path d="M9.3 8.2 11 5.8h10l1.7 2.4h3.1a3.7 3.7 0 0 1 3.7 3.7v11.6a3.7 3.7 0 0 1-3.7 3.7H6.2a3.7 3.7 0 0 1-3.7-3.7V11.9a3.7 3.7 0 0 1 3.7-3.7h3.1Z"/><circle cx="16" cy="17.7" r="6.1"/></svg></i></div>`;
}

function bankPreview(after) {
    const balance = after ? project.bank.balanceAfter : project.bank.balanceBefore;
    const bankMoney = formatBankMoney(balance);
    const isANZ = project.bank.template === "anz-au";
    const hasFixedBottom = project.bank.template === "commbank-au" || isANZ;
    const accountImage = after
        ? (project.assets.bankAccountAfter || project.assets.bankAccount)
        : (project.assets.bankAccountBefore || project.assets.bankAccount);
    const fields = project.bank.template === "bankofamerica-us"
        ? `<strong class="pvBankUSBalance">${bankMoney}</strong><strong class="pvBankUSCreditCard">${formatBankMoney(project.bank.creditCardBalance)}</strong>`
        : isANZ
            ? `<span class="pvBankANZFunds">${bankMoney}</span><span class="pvBankANZBalance">${bankMoney}</span>${after ? `<strong class="pvBankANZTransaction">+${formatBankMoney(project.bank.balanceAfter - project.bank.balanceBefore)}</strong>` : ""}`
            : `<span class="pvBankAvailable">${bankMoney}</span><span class="pvBankBalance">${bankMoney}</span><strong class="pvBankTotalAmount">${bankMoney}</strong><span class="pvBankCredits">${bankMoney}</span>`;
    const bottom = hasFixedBottom ? `<img class="pvBankBottom" src="${escapeAttr(project.assets.bankBottom)}" alt="">` : "";
    return `<div class="pvBank pvBankImage pvBank-${escapeAttr(project.bank.template)}"><img class="pvBankMain" src="${escapeAttr(accountImage)}" alt="">${fields}${bottom}</div>`;
}

function formatBankMoney(value) {
    return `${escapeHtml(project.bank.currencySymbol || project.money.currency)}${new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0)}`;
}

function money(value) {
    return `${escapeHtml(project.money.currency)} ${new Intl.NumberFormat("en-AU", { maximumFractionDigits: 2 }).format(Number(value) || 0)}`;
}

function preciseMoney(value) {
    return `${escapeHtml(project.money.currency)} ${new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0)}`;
}

function getPath(object, path) { return path.split(".").reduce((value, key) => value?.[key], object); }
function setPath(object, path, value) { const keys = path.split("."); const last = keys.pop(); const target = keys.reduce((item, key) => item[key] ??= {}, object); target[last] = value; }
function slug(value) { return String(value).toLowerCase().replace(/[^a-z0-9а-я]+/gi, "-").replace(/^-|-$/g, ""); }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }
function escapeAttr(value) { return escapeHtml(value).replace(/`/g, "&#96;"); }
function imageFormat(source) {
    if (String(source).startsWith("data:")) {
        return (String(source).match(/^data:image\/([^;,]+)/i)?.[1] || "image").toUpperCase();
    }
    const extension = String(source).split("?")[0].split(".").pop();
    return (extension || "image").toUpperCase();
}
