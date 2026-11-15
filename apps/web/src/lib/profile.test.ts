import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { mergeCursorItems, profileError, profileHref, validateProfileImage } from "./profile";
describe("profile client boundaries", () => {
  it("deduplicates cursor overlap without losing order or updates", () => {
    expect(mergeCursorItems([{ id: "a", text: "old" }, { id: "b", text: "b" }], [{ id: "b", text: "new" }, { id: "c", text: "c" }], item => item.id))
      .toEqual([{ id: "a", text: "old" }, { id: "b", text: "new" }, { id: "c", text: "c" }]);
  });
  it("rejects unbounded uploads before reading a preview", () => {
    expect(validateProfileImage({ size: 2097152, type: "image/png" })).toBe(true);
    expect(validateProfileImage({ size: 2097153, type: "image/jpeg" })).toBe(false);
    expect(validateProfileImage({ size: 0, type: "image/png" })).toBe(false);
    expect(validateProfileImage({ size: 1024, type: "image/svg+xml" })).toBe(false);
  });
  it("maps conflicts, proxy errors and privacy failures to actionable localized messages", () => {
    expect(profileError(new ApiError("PROFILE_VERSION_CONFLICT", 412), "en")).toContain("draft is safe");
    expect(profileError(new ApiError("SERVICE_UNAVAILABLE", 413), "vi")).toContain("2 MiB");
    expect(profileError(new ApiError("PROFILE_SECTION_PRIVATE", 403), "en")).toContain("private");
    expect(profileError(new ApiError("VERIFIED_ACCOUNT_REQUIRED", 403), "vi")).toContain("Xác minh");
  });
  it("encodes a profile identifier as one path segment", () => {
    expect(profileHref("vi", "a/../../login")).toBe("/vi/profiles/a%2F..%2F..%2Flogin");
  });
});
