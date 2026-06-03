const THEME_STORAGE_KEY = "workshop-theme";
const COLOUR_BLIND_THEMES = new Set(["protanopia", "deuteranopia", "tritanopia", "achromatopsia"]);
const VALID_THEMES = new Set(["default", "protanopia", "deuteranopia", "tritanopia", "achromatopsia", "high-contrast", "night"]);

const level1Card = document.getElementById("level-1-card");
const level1Start = document.getElementById("level-1-start");
const level1Status = document.getElementById("level-1-status");
const levelSelectStatus = document.getElementById("level-select-status");
const settingsButton = document.getElementById("settings-button");
const settingsPanel = document.getElementById("settings-panel");
const themeChoiceButtons = [...document.querySelectorAll("[data-theme-choice]")];

function readStoredFlag(key) {
  try {
    return localStorage.getItem(key) === "true";
  } catch {
    return false;
  }
}

function normalizeTheme(theme) {
  if (theme === "colourblind") {
    return "deuteranopia";
  }
  return VALID_THEMES.has(theme) ? theme : "default";
}

function getStoredTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme) {
      return normalizeTheme(savedTheme);
    }
  } catch {
    // Storage is optional; fall back to system preference.
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "night" : "default";
}

function applyTheme(theme) {
  const normalizedTheme = normalizeTheme(theme);
  document.documentElement.dataset.theme = normalizedTheme;
  document.documentElement.classList.toggle("scheme-colourblind", COLOUR_BLIND_THEMES.has(normalizedTheme));
  document.documentElement.classList.toggle("scheme-protanopia", normalizedTheme === "protanopia");
  document.documentElement.classList.toggle("scheme-deuteranopia", normalizedTheme === "deuteranopia");
  document.documentElement.classList.toggle("scheme-tritanopia", normalizedTheme === "tritanopia");
  document.documentElement.classList.toggle("scheme-achromatopsia", normalizedTheme === "achromatopsia");
  document.documentElement.classList.toggle("scheme-high-contrast", normalizedTheme === "high-contrast");
  document.documentElement.classList.toggle("scheme-night", normalizedTheme === "night");

  themeChoiceButtons.forEach((button) => {
    const active = button.dataset.themeChoice === normalizedTheme;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function persistTheme(theme) {
  const normalizedTheme = normalizeTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalizedTheme);
  } catch {
    // Theme still applies for this page load.
  }
  applyTheme(normalizedTheme);
}

function renderLevelCards() {
  const level1Complete = readStoredFlag("workshop-level-1-complete");

  level1Card.classList.toggle("level-card-complete", level1Complete);
  level1Start.textContent = level1Complete ? "Replay Simulation" : "Start Simulation";
  level1Status.textContent = level1Complete ? "Completed. Replay any time." : "Available from the start.";

  levelSelectStatus.textContent = "Start or replay the workshop simulation.";
}

settingsButton.addEventListener("click", () => {
  const expanded = settingsButton.getAttribute("aria-expanded") === "true";
  settingsButton.setAttribute("aria-expanded", String(!expanded));
  settingsPanel.classList.toggle("hidden", expanded);
});

themeChoiceButtons.forEach((button) => {
  button.addEventListener("click", () => persistTheme(button.dataset.themeChoice));
});

level1Start.addEventListener("click", () => {
  window.location.href = "level1.html";
});

applyTheme(getStoredTheme());
renderLevelCards();
