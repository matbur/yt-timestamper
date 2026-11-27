// @ts-check

/** @typedef {{ keepPlaylist: boolean }} Settings */

/** @type {Settings} */
export const DEFAULT_SETTINGS = { keepPlaylist: true };

/** @returns {Promise<Settings>} */
export async function getSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return { keepPlaylist: stored.keepPlaylist !== false };
}

/** @param {Partial<Settings>} changes */
export function setSettings(changes) {
  return chrome.storage.sync.set(changes);
}
