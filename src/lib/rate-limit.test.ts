import { describe, expect, it } from "vitest";
import {
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
  checkRateLimit,
  clientKey,
} from "./rate-limit";

describe("checkRateLimit", () => {
  it("allows requests up to the maximum and blocks the next one", () => {
    const key = "test-block";
    const now = 1_000_000;

    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i += 1) {
      expect(checkRateLimit(key, now).allowed).toBe(true);
    }

    const blocked = checkRateLimit(key, now);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("allows requests again once the window has passed", () => {
    const key = "test-reset";
    const now = 2_000_000;

    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i += 1) {
      checkRateLimit(key, now);
    }
    expect(checkRateLimit(key, now).allowed).toBe(false);

    expect(checkRateLimit(key, now + RATE_LIMIT_WINDOW_MS).allowed).toBe(true);
  });

  it("counts each key separately", () => {
    const now = 3_000_000;

    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i += 1) {
      checkRateLimit("test-a", now);
    }

    expect(checkRateLimit("test-a", now).allowed).toBe(false);
    expect(checkRateLimit("test-b", now).allowed).toBe(true);
  });
});

describe("clientKey", () => {
  it("uses the first address from x-forwarded-for", () => {
    const request = new Request("https://example.com", {
      headers: { "x-forwarded-for": "203.0.113.7, 10.0.0.1" },
    });
    expect(clientKey(request)).toBe("203.0.113.7");
  });

  it("falls back to anonymous when no address header is present", () => {
    expect(clientKey(new Request("https://example.com"))).toBe("anonymous");
  });
});
