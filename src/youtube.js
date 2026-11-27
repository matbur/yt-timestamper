// @ts-check

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * @param {string | undefined | null} url
 * @returns {boolean} true for pages on https://www.youtube.com/
 */
export function isYouTubeUrl(url) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "www.youtube.com";
  } catch {
    return false;
  }
}

/**
 * @param {unknown} id
 * @returns {id is string}
 */
export function isValidVideoId(id) {
  return typeof id === "string" && VIDEO_ID.test(id);
}

/**
 * Extracts the video id from a /watch?v=… or /shorts/… URL.
 * @param {string | undefined | null} url
 * @returns {string | null}
 */
export function videoIdFromUrl(url) {
  if (!isYouTubeUrl(url)) return null;
  const u = new URL(/** @type {string} */ (url));
  let id = null;
  if (u.pathname === "/watch") {
    id = u.searchParams.get("v");
  } else {
    const m = u.pathname.match(/^\/shorts\/([^/]+)\/?$/);
    if (m) id = m[1];
  }
  return isValidVideoId(id) ? id : null;
}

/**
 * @param {unknown} id
 * @param {unknown} seconds current playback time
 * @returns {string | null} watch URL with &t=<s>s, or null if input is invalid
 */
export function buildTimestampUrl(id, seconds) {
  if (!isValidVideoId(id)) return null;
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) return null;
  return `https://www.youtube.com/watch?v=${id}&t=${Math.floor(seconds)}s`;
}
