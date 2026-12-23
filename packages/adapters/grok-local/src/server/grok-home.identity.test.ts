import { describe, expect, it } from "vitest";
import { hasUsableGrokAuthValue, parseGrokAuthPayload } from "./grok-home.js";

const value = { key: "k", refresh_token: "r", expires_at: "2027-01-01T00:00:00Z" };

describe("parseGrokAuthPayload identity key", () => {
  it("accepts an <issuer>::<uuid> key", () => {
    const key = "https://auth.x.ai::b1a00492-073a-47ea-816f-4c329264a828";
    expect(parseGrokAuthPayload({ [key]: value })?.identityKey).toBe(key);
  });

  it("accepts the cursor::session key that Grok CLI 2.x writes for a Cursor sign-in", () => {
    const parsed = parseGrokAuthPayload({ "cursor::session": value });
    expect(parsed?.identityKey).toBe("cursor::session");
    expect(hasUsableGrokAuthValue(parsed!.value)).toBe(true);
  });

  it.each(["cursor::other", "session", "x::not-a-uuid"])("rejects the key %s", (key) => {
    expect(parseGrokAuthPayload({ [key]: value })).toBeNull();
  });
});
