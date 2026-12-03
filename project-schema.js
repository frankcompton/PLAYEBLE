export const PROJECT_STORAGE_KEY = "playable-constructor-project-v1";

export const DEFAULT_PROJECT = {
    version: 1,
    meta: {
        name: "Wintino / Bull Rush",
        casinoName: "Wintino",
        gameName: "Bull Rush"
    },
    money: {
        currency: "A$",
        startBalance: 0,
        smallWinBalance: 300,
        finalBalance: 11525
    },
    labels: {
        spin: "SPIN"
    },
    flow: {
        entry: "casino",
        afterWin: "casino",
        withdrawAction: "screen",
        pushAction: "bank"
    },
    casino: {
        theme: {
            primary: "#7d171b",
            accent: "#ffc32c",
            background: "#08090d",
            surface: "#17181e"
        },
        hero: {
            eyebrow: "WINTINO WELCOME BONUS",
            title: "125% UP TO A$ 1,333",
            subtitle: "+ 250 FREE SPINS",
            button: "JOIN NOW"
        },
        games: [
            { name: "COIN STRIKE", provider: "Hold and Win", image: "assets/coinnew.webp" },
            { name: "JOKER'S JEWELS", provider: "Pragmatic Play", image: "assets/jokernew.webp" },
            { name: "GATES OF OLYMPUS", provider: "Pragmatic Play", image: "assets/gatesnew.webp" },
            { name: "SUGAR RUSH", provider: "Pragmatic Play", image: "assets/sugarnew.webp" },
            { name: "BULL RUSH", provider: "PLAY NOW", image: "assets/bullnew.webp", playable: true },
            { name: "COIN VOLCANO 2", provider: "Hold and Win", image: "assets/volcanonew.webp" },
            { name: "WILD WEST RICHES", provider: "Wintino Games", image: "assets/wildwestnew.webp" },
            { name: "CHILI COINS XXXL", provider: "Hold and Win", image: "assets/chilinew.webp" }
        ]
    },
    withdrawal: {
        cardNumber: "••2994",
        cardExpiry: "11/29",
        email: "pruttojeummullo6178@gmail.com",
        quickAmounts: [50, 100, 200, 500]
    },
    notification: {
        appName: "MESSAGES",
        sender: "CommBank",
        time: "now",
        message: "Credit of AUD 11,525.00 to account *2994 on 17 Oct."
    },
    bank: {
        template: "commbank-au",
        name: "CommBank",
        accountName: "Smart Access",
        accountNumber: "062-000 1724 2994",
        currencySymbol: "$",
        balanceBefore: 0,
        balanceAfter: 11525,
        creditCardBalance: 0,
        transactionLabel: "Cash deposit",
        transactionDate: "17 Oct"
    },
    assets: {
        preloader: "assets/preloader.webp",
        casinoLogo: "assets/preloader.webp",
        casinoGameCard: "assets/bullnew.webp",
        gameLogo: "assets/logo.webp",
        background: "assets/background.webp",
        slotFrame: "assets/slot-frame.webp",
        bill: "assets/bill.webp",
        cards: "assets/cards.webp",
        notificationIcon: "assets/imessage.webp",
        bankLoading: "assets/au-loading.png",
        bankAccount: "assets/au-guide.png",
        symbols: {
            s1: "assets/symbols/cherry.webp",
            s2: "assets/symbols/lemon.webp",
            s3: "assets/symbols/bar.webp",
            s4: "assets/symbols/grape.webp",
            s5: "assets/symbols/melon.webp",
            s6: "assets/symbols/orange.webp",
            s7: "assets/symbols/plum.webp",
            coin: "assets/symbols/coin.webp",
            bonus: "assets/symbols/coin2.webp"
        }
    }
};

export const mergeProject = function mergeProject(source = {}) {
    return deepMerge(JSON.parse(JSON.stringify(DEFAULT_PROJECT)), source);
};

export const loadStoredProject = function loadStoredProject() {
    if (globalThis.__PLAYABLE_PROJECT__) {
        return mergeProject(globalThis.__PLAYABLE_PROJECT__);
    }

    try {
        const source = JSON.parse(localStorage.getItem(PROJECT_STORAGE_KEY) || "null");
        return source ? mergeProject(source) : null;
    } catch (error) {
        console.warn("Could not load constructor project", error);
        return null;
    }
};

export const saveStoredProject = function saveStoredProject(project) {
    localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(mergeProject(project)));
};

function deepMerge(target, source) {
    if (!source || typeof source !== "object") {
        return target;
    }

    Object.entries(source).forEach(([key, value]) => {
        if (value && typeof value === "object" && !Array.isArray(value)) {
            target[key] = deepMerge(target[key] && typeof target[key] === "object" ? target[key] : {}, value);
        } else if (value !== undefined) {
            target[key] = value;
        }
    });

    return target;
}
