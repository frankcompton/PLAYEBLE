import { gameConfig } from "./config.js";
import { loadStoredProject } from "./project-schema.js";

const project = loadStoredProject();

if (project) {
    applyProjectToConfig(project);
    applyProjectToDocument(project);
    window.playableProject = project;
}

function applyProjectToConfig(value) {
    const currency = value.money.currency || "A$";
    gameConfig.balance.currency = currency;
    gameConfig.balance.startValue = number(value.money.startBalance);
    gameConfig.currency.effectCoinText = currency;
    if (gameConfig.fx) {
        gameConfig.fx.coinRainText = currency;
    }

    if (gameConfig.spins[1]) {
        gameConfig.spins[1].balance = number(value.money.smallWinBalance);
        gameConfig.spins[1].bonusCash = number(value.money.smallWinBalance);
    }

    if (gameConfig.spins[2]) {
        gameConfig.spins[2].balance = number(value.money.finalBalance);
        gameConfig.spins[2].bonusCash = number(value.money.finalBalance);
    }

    gameConfig.withdrawal.card.number = value.withdrawal.cardNumber;
    gameConfig.withdrawal.card.expiry = value.withdrawal.cardExpiry;
    gameConfig.withdrawal.email = value.withdrawal.email;
    gameConfig.withdrawal.quickAmounts = value.withdrawal.quickAmounts;

    gameConfig.assets.background = value.assets.background;
    gameConfig.assets.logo = value.assets.gameLogo;
    gameConfig.assets.ui.balancePanel = value.assets.balancePanel;
    gameConfig.assets.ui.betWinPanel = value.assets.betWinPanel;
    gameConfig.assets.ui.spinButton = value.assets.spinButton;
    gameConfig.assets.jackpotsPanel = value.assets.jackpotsPanel;
    gameConfig.assets.slotFrame = value.assets.slotFrame;
    gameConfig.assets.frameBackground = value.assets.frameBackground;
    gameConfig.assets.bill = value.assets.bill;
    Object.assign(gameConfig.assets.symbols, value.assets.symbols);
}

function applyProjectToDocument(value) {
    document.documentElement.classList.add("has-constructor-project");
    document.documentElement.dataset.bankTemplate = value.bank.template || "commbank-au";
    document.documentElement.dataset.gameTemplate = value.game?.template || "bull-rush";
    document.title = value.meta.casinoName;

    const theme = value.casino.theme;
    document.documentElement.style.setProperty("--casino-primary", theme.primary);
    document.documentElement.style.setProperty("--casino-primary-dark", shadeHex(theme.primary, -34));
    document.documentElement.style.setProperty("--casino-primary-glow", rgbaHex(theme.primary, 0.58));
    document.documentElement.style.setProperty("--casino-primary-soft", rgbaHex(theme.primary, 0.38));
    document.documentElement.style.setProperty("--casino-accent", theme.accent);
    document.documentElement.style.setProperty("--casino-background", theme.background);
    document.documentElement.style.setProperty("--casino-surface", theme.surface);

    setText("casinoBalanceText", formatMoney(value.money.startBalance, value.money.currency));
    setText("spinText", value.labels.spin);
    setText("betAmount", formatPreciseMoney(value.money.bet, value.money.currency));
    setText("grandJackpotValue", formatPreciseMoney(value.money.grandJackpot, value.money.currency));
    setText("majorJackpotValue", formatPreciseMoney(value.money.majorJackpot, value.money.currency));
    setText("minorJackpotValue", formatPreciseMoney(value.money.minorJackpot, value.money.currency));
    setTextBySelector("#tryAgainBtn span", value.labels.spin);
    setText("withdrawalCurrency", value.money.currency);
    setText("withdrawalBonus", formatMoney(0, value.money.currency));
    setText("casinoHeroEyebrow", value.casino.hero.eyebrow);
    setText("casinoHeroTitle", value.casino.hero.title);
    setText("casinoHeroSubtitle", value.casino.hero.subtitle);
    setText("casinoHeroButton", value.casino.hero.button);
    setText("projectPushApp", value.notification.appName);
    setText("projectPushSender", value.notification.sender);
    setText("projectPushTime", value.notification.time);
    setText("projectPushMessage", value.notification.message);
    setText("projectBankName", value.bank.name);
    setText("projectBankAccountName", value.bank.accountName);
    setText("projectBankAccountNumber", value.bank.accountNumber);
    const bankCurrency = value.bank.currencySymbol || value.money.currency;
    setText("projectBankAvailableBefore", formatBankMoney(value.bank.balanceBefore, bankCurrency));
    setText("projectBankAvailableAfter", formatBankMoney(value.bank.balanceAfter, bankCurrency));
    setText("projectBankBefore", formatBankMoney(value.bank.balanceBefore, bankCurrency));
    setText("projectBankAfter", formatBankMoney(value.bank.balanceAfter, bankCurrency));
    setText("projectBankTotalBefore", formatBankMoney(value.bank.balanceBefore, bankCurrency));
    setText("projectBankTotalAfter", formatBankMoney(value.bank.balanceAfter, bankCurrency));
    setText("projectBankCreditsBefore", formatBankMoney(value.bank.balanceBefore, bankCurrency));
    setText("projectBankCreditsAfter", formatBankMoney(value.bank.balanceAfter, bankCurrency));
    setText("projectBankUSCreditCard", formatBankMoney(value.bank.creditCardBalance, bankCurrency));
    setText("projectBankTransactionLabel", value.bank.transactionLabel);
    setText("projectBankTransactionDate", value.bank.transactionDate);
    setText("projectBankTransactionAmount", `+${formatBankMoney(value.bank.balanceAfter - value.bank.balanceBefore, bankCurrency)}`);

    setImage("preloaderLogo", value.assets.preloader);
    setImage("gameLoaderLogo", value.assets.gameLogo);
    setImageBySelector(".casinoHeaderLogo", value.assets.casinoLogo);
    setImageBySelector("#withdrawalCardPanel img", value.assets.cards);
    setImage("projectPushIcon", value.assets.notificationIcon);
    setImage("projectBankLoadingImage", value.assets.bankLoading);
    setImage("projectBankMainImage", value.assets.bankAccount);
    setImage("projectBankBottomImage", value.assets.bankBottom);
    setImage("jackpotMetersArt", value.assets.jackpotsPanel);
    setImage("spinButtonArt", value.assets.spinButton);
    document.querySelectorAll(".betWinPanelArt").forEach((image) => {
        image.src = value.assets.betWinPanel;
    });
    const gameLoader = document.getElementById("bullRushLoader");
    if (gameLoader && value.assets.background) {
        gameLoader.style.setProperty("--game-loader-background-image", `url("${cssUrl(value.assets.background)}")`);
    }
    renderCasinoGames(value.casino.games);
}

function formatPreciseMoney(amount, currency) {
    const value = Number(amount) || 0;
    return `${currency || "A$"} ${value.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function renderCasinoGames(games) {
    const cards = Array.from(document.querySelectorAll(".casinoGameGrid .casinoGameCard"));
    cards.forEach((card, index) => {
        const game = index === 0
            ? { name: "DOGS HOUSE", provider: "Pragmatic Play", image: "assets/dog.webp" }
            : games[index];
        if (!game) {
            card.style.display = "none";
            return;
        }

        card.style.display = "";
        const image = card.querySelector(".casinoGameArtwork img");
        const title = card.querySelector(":scope > strong");
        const provider = Array.from(card.querySelectorAll(":scope > span")).find((span) => !span.classList.contains("casinoCardBadge"));
        if (image) {
            image.src = game.image;
            image.alt = game.name;
        }
        if (title) title.textContent = game.name;
        if (provider) provider.textContent = game.provider;
    });
}

function setText(id, text) {
    const element = document.getElementById(id);
    if (element) element.textContent = text ?? "";
}

function setTextBySelector(selector, text) {
    const element = document.querySelector(selector);
    if (element) element.textContent = text ?? "";
}

function setImage(id, src) {
    const image = document.getElementById(id);
    if (image && src) image.src = src;
}

function setImageBySelector(selector, src) {
    const image = document.querySelector(selector);
    if (image && src) image.src = src;
}

function cssUrl(value) {
    return String(value || "").replace(/["\\\n\r]/g, (character) => `\\${character}`);
}

function number(value) {
    return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function formatMoney(value, currency) {
    return `${currency} ${new Intl.NumberFormat("en-AU", { maximumFractionDigits: 2 }).format(number(value))}`;
}

function formatBankMoney(value, currency) {
    return `${currency}${new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(number(value))}`;
}

function shadeHex(hex, amount) {
    const clean = String(hex || "").replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(clean)) return hex;
    const channels = [0, 2, 4].map((offset) => Math.max(0, Math.min(255, parseInt(clean.slice(offset, offset + 2), 16) + amount)));
    return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function rgbaHex(hex, alpha) {
    const clean = String(hex || "").replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(clean)) return `rgba(125, 23, 27, ${alpha})`;
    const channels = [0, 2, 4].map((offset) => parseInt(clean.slice(offset, offset + 2), 16));
    return `rgba(${channels.join(", ")}, ${alpha})`;
}
