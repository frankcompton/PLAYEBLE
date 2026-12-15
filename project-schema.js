export const PROJECT_STORAGE_KEY = "playable-constructor-project-v1";

export const DEFAULT_PROJECT = {
    version: 1,
    scenarioType: "game",
    meta: {
        name: "Wintino / Bull Rush",
        casinoName: "Wintino",
        gameName: "Bull Rush"
    },
    game: {
        template: "bull-rush"
    },
    desktop: {
        slot: "bull-rush",
        recordings: {},
        withdrawal: false,
        notification: false,
        bank: false
    },
    money: {
        currency: "A$",
        startBalance: 0,
        smallWinBalance: 300,
        finalBalance: 11525,
        bet: 15,
        grandJackpot: 10000.88,
        majorJackpot: 507.72,
        minorJackpot: 42.95
    },
    labels: {
        spin: "SPIN"
    },
    pwa: {
        language: "",
        english: { description: "", whatsNew: "" },
        storeType: "google",
        appName: "Jackpot World",
        provider: "Playson",
        subtitle: "Play, win and enjoy every day",
        appleCategory: "Games",
        appleLanguage: "EN",
        appleLanguageName: "English",
        appleSize: "19.1 MB",
        appleVersion: "1.1",
        appleDevice: "Only for iPhone",
        applePriceLine: "Free · Designed for iPhone",
        rating: 4.8,
        reviewCount: "36 тыс.+",
        downloads: "1 млн+",
        ageRating: "18+",
        updatedDate: "7 декабря 2026 г.",
        description: "Jackpot World — это яркие игровые автоматы, крупные джекпоты, ежедневные бонусы и быстрый доступ к любимым играм. Установите приложение и играйте с любого устройства.",
        whatsNew: "Исправления ошибок и небольшие улучшения.",
        logo: "assets/bull-rush-icon.webp",
        fonts: {
            googleSansLatin: "assets/google-sans-latin.woff2",
            googleSansCyrillic: "assets/google-sans-cyrillic.woff2",
            robotoLatin400: "assets/roboto-latin-400.woff2",
            robotoCyrillic400: "assets/roboto-cyrillic-400.woff2",
            robotoLatin500: "assets/roboto-latin-500.woff2"
        },
        screenshots: [
            "assets/au-account.png",
            "assets/us-account.png",
            "assets/au-guide.png"
        ],
        labels: {
            storeName: "Google Play",
            containsAds: "Содержит рекламу",
            inAppPurchases: "Покупки в приложении",
            reviews: "Отзывы",
            downloads: "Загрузки",
            editorsChoice: "Выбор редакции",
            ageRating: "Рейтинг для",
            install: "Установить",
            installing: "Установка…",
            open: "Открыть",
            share: "Поделиться",
            wishlist: "Добавить в список желаний",
            devices: "Это приложение доступно для всех ваших устройств",
            about: "Об этой игре",
            updated: "Обновлено",
            dataSafety: "Безопасность данных",
            ratings: "Оценки и отзывы",
            seeAllReviews: "Посмотреть все отзывы",
            whatsNew: "Что нового",
            helpful: "Вы нашли это полезным?",
            yes: "Да",
            no: "Нет",
            navGames: "Games",
            navApps: "Apps",
            navMovies: "Movies & TV",
            navBooks: "Books",
            appleInstall: "Install",
            appleInstalling: "Installing…",
            appleOpen: "Open",
            appleScreenshots: "iPhone Screenshots",
            appleInformation: "Information",
            applePrivacy: "App Privacy",
            appleDataNotCollected: "Data Not Collected",
            appleNavToday: "Today",
            appleNavGames: "Games",
            appleNavApps: "Apps",
            appleNavArcade: "Arcade",
            appleNavSearch: "Search"
        },
        reviews: [
            { name: "Brian Scott", date: "23 нояб. 2026 г.", rating: 5, text: "Вывел выигрыш уже три раза за этот месяц — каждый раз меньше чем за час.", reply: "Спасибо за отзыв! Рады, что вам понравилось приложение." },
            { name: "T. Lee", date: "29 окт. 2026 г.", rating: 5, text: "Не ожидал, но приложение действительно меня удивило. Всё работает быстро.", reply: "Спасибо, что выбрали наше приложение!" },
            { name: "Steph M.", date: "21 окт. 2026 г.", rating: 4, text: "Красивые игры и удобный интерфейс. Играю каждый день.", reply: "Благодарим за вашу оценку!" }
        ]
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
            { name: "DOGS HOUSE", provider: "Pragmatic Play", image: "assets/dog.webp" },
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
        desktop: "assets/desktop.png",
        lockscreen: "assets/lockscreen.png",
        lockscreenFontRegular: "assets/SF-Pro-Display-Regular.otf",
        lockscreenFontSemibold: "assets/SF-Pro-Display-Semibold.otf",
        bankFontRegular: "assets/CBABeaconSans-Regular.ttf",
        bankFontBold: "assets/CBABeaconSans-Bold.ttf",
        preloader: "assets/preloader.webp",
        casinoLogo: "assets/preloader.webp",
        casinoGameCard: "assets/bullnew.webp",
        gameLogo: "assets/logo.webp",
        balancePanel: "assets/balance.webp",
        betWinPanel: "assets/balance2.webp",
        jackpotsPanel: "assets/jackpots.webp",
        spinButton: "assets/spin_btn.webp",
        background: "assets/background.webp",
        slotFrame: "assets/slot-frame.webp",
        frameBackground: "assets/frame-bg.png",
        bill: "assets/bill.webp",
        cards: "assets/cards.webp",
        notificationIcon: "assets/imessage.webp",
        bankLoading: "assets/bank-loading.webp",
        bankAccount: "assets/comm_main.webp",
        bankBottom: "assets/comm_bot.webp",
        bankAccountBefore: "assets/comm_main.webp",
        bankAccountAfter: "assets/comm_main.webp",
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
    const project = deepMerge(JSON.parse(JSON.stringify(DEFAULT_PROJECT)), source);
    const savedDesktop = source?.desktop;
    if (!savedDesktop?.slot) {
        const recordingName = savedDesktop?.recordingName || "";
        const isCoinStrike = /coin[ _-]*strike/i.test(recordingName) ||
            (!recordingName && project.game.template === "coin-strike");
        project.desktop.slot = isCoinStrike ? "coin-strike" : "bull-rush";
        if (savedDesktop?.recordingId) {
            project.desktop.recordings[project.desktop.slot] = {
                id: savedDesktop.recordingId,
                name: recordingName
            };
        }
    }

    // Keep older locally saved projects on the current bundled artwork.
    if (project.assets.balancePanel === "assets/balance.png") {
        project.assets.balancePanel = "assets/balance.webp";
    }
    if (project.bank.template === "commbank-au") {
        if (project.assets.bankLoading === "assets/au-loading.png") {
            project.assets.bankLoading = "assets/bank-loading.webp";
        }
        const oldCommScreens = new Set([
            "assets/au-guide.png",
            "assets/bank-account-before.webp",
            "assets/bank-account-after.webp"
        ]);
        if (!project.assets.bankAccount || oldCommScreens.has(project.assets.bankAccount)) {
            project.assets.bankAccount = "assets/comm_main.webp";
        }
        project.assets.bankAccountBefore = project.assets.bankAccount;
        project.assets.bankAccountAfter = project.assets.bankAccount;
        if (!project.assets.bankBottom) project.assets.bankBottom = "assets/comm_bot.webp";
    }

    return project;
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
