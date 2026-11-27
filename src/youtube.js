// @ts-check

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID = /^[A-Za-z0-9_-]{2,64}$/;
const PLAYLIST_INDEX = /^[1-9][0-9]{0,4}$/;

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
 * @typedef {{ list: string, index?: string }} Playlist
 */

/**
 * Reads a valid `list` (and `index`, if valid) from a YouTube URL.
 * @param {string | undefined | null} url
 * @returns {Playlist | null}
 */
export function playlistFromUrl(url) {
  if (!isYouTubeUrl(url)) return null;
  const params = new URL(/** @type {string} */ (url)).searchParams;
  const list = params.get("list");
  if (!list || !PLAYLIST_ID.test(list)) return null;
  const index = params.get("index");
  return index && PLAYLIST_INDEX.test(index) ? { list, index } : { list };
}

/**
 * @param {unknown} id
 * @param {unknown} seconds current playback time
 * @param {Playlist | null} [playlist] kept in the URL when given and valid
 * @returns {string | null} watch URL with &t=<s>s, or null if input is invalid
 */
export function buildTimestampUrl(id, seconds, playlist = null) {
  if (!isValidVideoId(id)) return null;
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) return null;
  let url = `https://www.youtube.com/watch?v=${id}`;
  if (playlist && PLAYLIST_ID.test(playlist.list)) {
    url += `&list=${playlist.list}`;
    if (playlist.index && PLAYLIST_INDEX.test(playlist.index)) url += `&index=${playlist.index}`;
  }
  return `${url}&t=${Math.floor(seconds)}s`;
}
