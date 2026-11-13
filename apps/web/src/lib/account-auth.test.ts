import { describe, expect, it } from "vitest";
import { accountDestination, emailLinkToken } from "./account-auth";
describe("account links", () => {
  it("allows only known local destinations after password login", () => {
    expect(accountDestination("vi", "/vi/studio")).toBe("/vi/studio");
    for (const path of [
      "https://evil.example",
      "//evil.example",
      "/vi/account?next=https://evil.example",
      "/en/studio",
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
