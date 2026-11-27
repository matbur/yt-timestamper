// @ts-check
import { getSettings } from "./settings.js";
import { buildTimestampUrl, isValidVideoId, isYouTubeUrl, playlistFromUrl, videoIdFromUrl } from "./youtube.js";

const SIZES = [16, 32, 48, 128];
const ERROR_BADGE_MS = 2000;

/** @param {"color" | "gray"} variant */
function iconPaths(variant) {
  return Object.fromEntries(SIZES.map((s) => [String(s), `/icons/${variant}-${s}.png`]));
}

/**
 * Colors the icon on YouTube tabs and grays it everywhere else.
 * Without the "tabs" permission `url` is only set for tabs matching host_permissions,
 * so an empty URL means "not YouTube".
 * @param {number} tabId
 * @param {string | undefined} url
 */
async function updateTab(tabId, url) {
  const onYouTube = isYouTubeUrl(url);
  try {
    await chrome.action.setIcon({ tabId, path: iconPaths(onYouTube ? "color" : "gray") });
    await chrome.action.setTitle({
      tabId,
      title: onYouTube ? "Reload this video at the current time" : "YT Timestamper (YouTube only)",
    });
    await (onYouTube ? chrome.action.enable(tabId) : chrome.action.disable(tabId));
  } catch {
    // The tab was closed while we were updating it.
  }
}

async function updateAllTabs() {
  const tabs = await chrome.tabs.query({});
  await Promise.all(tabs.map((t) => (t.id === undefined ? undefined : updateTab(t.id, t.url))));
}

/**
 * Runs in the page (MAIN world) so it can reach the YouTube player API.
 * Must be self-contained: it is serialized and injected by chrome.scripting.
 * @returns {{ id: unknown, time: unknown }}
 */
function readPlayerState() {
  /** @type {any} */
  const player = document.getElementById("movie_player") ?? document.getElementById("shorts-player");
  let id = null;
  let time = null;
  try {
    id = player?.getVideoData?.()?.video_id ?? null;
    time = player?.getCurrentTime?.() ?? null;
  } catch {
    // Fall back to the <video> element below.
  }
  if (typeof time !== "number") {
    const video = document.querySelector("video");
    time = video ? video.currentTime : null;
  }
  return { id, time };
}

/** @param {number} tabId */
async function flashError(tabId) {
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: "#D32F2F" });
    await chrome.action.setBadgeText({ tabId, text: "!" });
    setTimeout(() => chrome.action.setBadgeText({ tabId, text: "" }).catch(() => {}), ERROR_BADGE_MS);
  } catch {
    // Tab closed.
  }
}

chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id === undefined || !isYouTubeUrl(tab.url)) return;
  const tabId = tab.id;

  let state = null;
  try {
    const [result] = await chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", func: readPlayerState });
    state = result?.result ?? null;
  } catch {
    // Page not scriptable (e.g. still loading).
  }

  // Values from the page are untrusted; buildTimestampUrl validates both.
  const urlId = videoIdFromUrl(tab.url);
  const id = isValidVideoId(state?.id) ? state.id : urlId;
  const { keepPlaylist } = await getSettings();
  const target = buildTimestampUrl(id, state?.time, keepPlaylist ? playlistFromUrl(tab.url) : null);
  if (!target) {
    await flashError(tabId);
    return;
  }
  await chrome.tabs.update(tabId, { url: target });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url !== undefined || changeInfo.status !== undefined) {
    if (changeInfo.status === "loading") chrome.action.setBadgeText({ tabId, text: "" }).catch(() => {});
    updateTab(tabId, tab.url);
  }
});

chrome.runtime.onInstalled.addListener(updateAllTabs);
chrome.runtime.onStartup.addListener(updateAllTabs);
