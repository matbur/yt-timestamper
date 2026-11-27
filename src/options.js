// @ts-check
import { getSettings, setSettings } from "./settings.js";

const checkbox = /** @type {HTMLInputElement} */ (document.getElementById("keepPlaylist"));

getSettings().then((s) => {
  checkbox.checked = s.keepPlaylist;
});

checkbox.addEventListener("change", () => {
  setSettings({ keepPlaylist: checkbox.checked });
});
