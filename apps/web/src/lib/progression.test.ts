import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { playtime, progressionError } from "./progression";
describe("progression presentation", () => {
  it("does not round a short session up to an invented hour", () => {
    expect(playtime(0, "en")).toBe("0 sec");expect(playtime(59, "vi")).toBe("59 giây");expect(playtime(3599, "en")).toBe("59 min");expect(playtime(5400, "en")).toBe("1.5 hours");
  });
  it("explains the action needed for active sessions and version conflicts", () => {
    expect(progressionError(new ApiError("PLAY_SESSION_ALREADY_ACTIVE", 409), "en")).toContain("End it");
    expect(progressionError(new ApiError("CATALOG_VERSION_CONFLICT", 412), "en")).toContain("draft is preserved");
    expect(progressionError(new ApiError("GAME_SERVER_NOT_CONFIGURED", 409), "vi")).toContain("chưa bật");
  });
});
