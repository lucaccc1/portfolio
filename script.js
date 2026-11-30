export const BOOT_LINES = [
    "Connecting to lucacoccia@portfolio...",
    "Authenticating guest session...",
    "Loading profile data...",
    "Loading projects/...",
    "Welcome, visitor.",
];

export const BOOT_TIMING = {
    lineDelayMs: 180,
    charDelayMs: 9,
    endPauseMs: 280,
    fadeMs: 200,
};

export const calculateBootTiming = (lines = BOOT_LINES, timing = BOOT_TIMING) => {
    const totalChars = lines.reduce((sum, line) => sum + line.length, 0);
    return (totalChars * timing.charDelayMs + lines.length * timing.lineDelayMs + timing.endPauseMs + timing.fadeMs);
};

export function shouldSkipBoot({
    search = "",
    sessionSeen = false,
    prefersReducedMotion = false,
} = {}) {
    const params = new URLSearchParams(search);
    if (params.get("autostart") === "1" || params.get("skip") === "1") {
        return true;
    }
    if (prefersReducedMotion) {
        return true;
    }
    return Boolean(sessionSeen);
}

function readBootSeen() {
    try {
        return sessionStorage.getItem("bootSeen") === "true";
    } catch {
        return false;
    }
}

function writeBootSeen(seen) {
    try {
        if (seen) {
            sessionStorage.setItem("bootSeen", "true");
        } else {
            sessionStorage.removeItem("bootSeen");
        }
    } catch { }
}

export function initPortfolio() {
    const bootTextEl = document.getElementById("boottext");
    const bootScreenEl = document.getElementById("bootscreen");
    const mainContentEl = document.getElementById("main-content");
    const skipBootBtn = document.getElementById("skipboot");

    if (!bootTextEl || !bootScreenEl || !mainContentEl) {
        return;
    }

    let activeRunId = 0;

    function showMainContentImmediate() {
        activeRunId++;
        bootScreenEl.hidden = true;
        bootScreenEl.style.opacity = "1";
        mainContentEl.hidden = false;
        writeBootSeen(true);
    }

    function runBoot() {
        bootTextEl.textContent = BOOT_LINES.join("\n");
    }

    const handleSkipInput = () => {
        if (!bootScreenEl.hidden) {
            showMainContentImmediate();
        }
    };

    if (skipBootBtn) {
        skipBootBtn.addEventListener("click", handleSkipInput);
    }
    bootScreenEl.addEventListener("click", handleSkipInput);
    window.addEventListener("keydown", (event) => {
        if (!bootScreenEl.hidden && !event.metaKey && !event.ctrlKey && !event.altKey) {
            handleSkipInput();
        }
    });

    const prefersReducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const skip = shouldSkipBoot({
        search: window.location.search,
        sessionSeen: readBootSeen(),
        prefersReducedMotion,
    });

    if (skip) {
        showMainContentImmediate();
    } else {
        runBoot();
    }
}

if (typeof document !== "undefined") {
    initPortfolio();
}