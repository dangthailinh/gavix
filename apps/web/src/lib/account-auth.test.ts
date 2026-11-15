import { describe, expect, it } from "vitest";
import { accountDestination, emailLinkToken } from "./account-auth";
describe("account links", () => {
  it("allows only known local destinations after password login", () => {
    expect(accountDestination("vi", "/vi/studio")).toBe("/vi/studio");
    expect(accountDestination("vi", "/vi/profile/settings")).toBe("/vi/profile/settings");
    expect(accountDestination("vi", "/vi/u/creator_one")).toBe("/vi/u/creator_one");
    expect(accountDestination("vi", "/vi/profiles/11111111-1111-1111-1111-111111111111")).toBe("/vi/profiles/11111111-1111-1111-1111-111111111111");
    for (const path of [
      "https://evil.example",
      "//evil.example",
      "/vi/account?next=https://evil.example",
      "/en/studio",
      "/vi/u/name?next=//evil.example",
      "/vi/u/%2f%2fevil.example",
      "/vi/profiles/not-a-uuid",
      null,
    ]) {
      expect(accountDestination("vi", path)).toBe("/vi/account");
    }
  });
  it("reads only valid email tokens from a fragment", () => {
    const token = "a".repeat(43);
    expect(emailLinkToken(`#token=${token}`)).toBe(token);
    for (const fragment of [
      "",
      "#token=short",
      `#token=${"a".repeat(44)}`,
      `#token=${"+".repeat(43)}`,
    ]) {
      expect(emailLinkToken(fragment)).toBe("");
    }
  });
});
