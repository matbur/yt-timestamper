import { describe, expect, it } from "vitest";
import { buildTimestampUrl, isValidVideoId, isYouTubeUrl, playlistFromUrl, videoIdFromUrl } from "../src/youtube.js";

describe("isYouTubeUrl", () => {
  it.each([
    "https://www.youtube.com/",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/abcdefghijk",
  ])("accepts %s", (url) => expect(isYouTubeUrl(url)).toBe(true));

  it.each([
    undefined,
    "",
    "not a url",
    "https://example.com/",
    "http://www.youtube.com/",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com.evil.com/",
    "chrome://newtab/",
  ])("rejects %s", (url) => expect(isYouTubeUrl(url)).toBe(false));
});

describe("isValidVideoId", () => {
  it("accepts 11 url-safe characters", () => expect(isValidVideoId("a-_B0cdEfGh")).toBe(true));
  it.each([null, 42, "short", "dQw4w9WgXcQx", "dQw4w9WgXc&", "dQw4w9WgX/Q"])("rejects %s", (id) =>
    expect(isValidVideoId(id)).toBe(false),
  );
});

describe("videoIdFromUrl", () => {
  it("reads v from /watch", () => {
    expect(videoIdFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1&index=3&t=10s")).toBe("dQw4w9WgXcQ");
  });

  it("reads id from /shorts", () => {
    expect(videoIdFromUrl("https://www.youtube.com/shorts/abcdefghijk")).toBe("abcdefghijk");
  });

  it.each([
    "https://www.youtube.com/",
    "https://www.youtube.com/watch",
    "https://www.youtube.com/watch?v=bad",
    "https://www.youtube.com/@channel",
    "https://example.com/watch?v=dQw4w9WgXcQ",
  ])("returns null for %s", (url) => expect(videoIdFromUrl(url)).toBeNull());
});

describe("buildTimestampUrl", () => {
  it("floors the time to whole seconds", () => {
    expect(buildTimestampUrl("dQw4w9WgXcQ", 83.7)).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=83s");
  });

  it("supports 0", () => {
    expect(buildTimestampUrl("dQw4w9WgXcQ", 0)).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=0s");
  });

  it.each([-1, NaN, Infinity, "12", null])("rejects time %s", (t) => {
    expect(buildTimestampUrl("dQw4w9WgXcQ", t)).toBeNull();
  });

  it("rejects an invalid id", () => expect(buildTimestampUrl("x&y=1", 5)).toBeNull());

  it("keeps list and index", () => {
    expect(buildTimestampUrl("dQw4w9WgXcQ", 30, { list: "PLabc_123", index: "4" })).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc_123&index=4&t=30s",
    );
  });

  it("keeps list without index", () => {
    expect(buildTimestampUrl("dQw4w9WgXcQ", 30, { list: "PLabc_123" })).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc_123&t=30s",
    );
  });

  it("drops an invalid list", () => {
    expect(buildTimestampUrl("dQw4w9WgXcQ", 30, { list: "a&b=c", index: "4" })).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s",
    );
  });

  it("drops an invalid index", () => {
    expect(buildTimestampUrl("dQw4w9WgXcQ", 30, { list: "PLabc_123", index: "0" })).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc_123&t=30s",
    );
  });
});

describe("playlistFromUrl", () => {
  const base = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

  it("reads list and index", () => {
    expect(playlistFromUrl(`${base}&list=PLabc_123&index=4&t=10s&pp=xyz`)).toEqual({ list: "PLabc_123", index: "4" });
  });

  it("reads list without index", () =>
    expect(playlistFromUrl(`${base}&list=PLabc_123`)).toEqual({ list: "PLabc_123" }));

  it("skips an invalid index", () => {
    expect(playlistFromUrl(`${base}&list=PLabc_123&index=-1`)).toEqual({ list: "PLabc_123" });
  });

  it.each([base, `${base}&list=`, `${base}&list=a%26b`, "https://example.com/watch?list=PLabc_123"])(
    "returns null for %s",
    (url) => expect(playlistFromUrl(url)).toBeNull(),
  );
});
