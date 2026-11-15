import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";
import { PlayTracker } from "./play-tracker";
import type { PlaySession } from "./progression";
vi.mock("./api", () => ({ api: vi.fn() }));
const base: PlaySession = { id: "session", gameId: "game", channel: "WEB", sequence: 0, playedSeconds: 0, startedAt: "2026-11-15T00:00:00Z", expiresAt: "2026-11-15T04:00:00Z", paused: false, ended: false };
const flush = () => new Promise(resolve => setTimeout(resolve, 0));
describe("playtime tracking transport", () => {
  beforeEach(() => { vi.resetAllMocks(); vi.stubGlobal("document", { hidden: false }); });
  afterEach(() => vi.unstubAllGlobals());
  it("retries the identical heartbeat after an uncertain network result", async () => {
    vi.mocked(api).mockResolvedValueOnce(base).mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce({ ...base, sequence: 1, playedSeconds: 30 }).mockResolvedValueOnce({ ...base, sequence: 2, paused: true });
    const failure = vi.fn(), update = vi.fn(), tracker = new PlayTracker("game", update, failure);
    await tracker.start(); tracker.heartbeat(false); await flush(); tracker.heartbeat(true); await flush(); await flush();
    const requests = vi.mocked(api).mock.calls.slice(1).map(([, init]) => JSON.parse(init!.body as string));
    expect(requests).toEqual([{ sequence: 1, paused: false }, { sequence: 1, paused: false }, { sequence: 2, paused: true }]);
    expect(failure).toHaveBeenCalledOnce(); expect(update).toHaveBeenLastCalledWith(expect.objectContaining({ paused: true }));
  });
  it("stops a session whose start completes after the component unmounts", async () => {
    let resolve!: (value: PlaySession) => void;
    vi.mocked(api).mockImplementationOnce(() => new Promise<PlaySession>(done => { resolve = done; })).mockResolvedValueOnce(undefined);
    const update = vi.fn(), tracker = new PlayTracker("game", update, vi.fn());
    const starting = tracker.start(); tracker.stop(); resolve(base); await starting; await flush();
    expect(update).not.toHaveBeenCalled(); expect(api).toHaveBeenLastCalledWith("/me/play-sessions/session", expect.objectContaining({ method: "DELETE" }));
  });
  it("starts paused when a game loads in a hidden tab and never sends user IDs or elapsed seconds", async () => {
    vi.stubGlobal("document", { hidden: true });vi.mocked(api).mockResolvedValueOnce(base).mockResolvedValueOnce({ ...base, sequence: 1, paused: true });
    const tracker = new PlayTracker("game", vi.fn(), vi.fn());await tracker.start();await flush();
    const [path, init] = vi.mocked(api).mock.calls[0];expect(path).toBe("/me/play-sessions");expect(JSON.parse(init!.body as string)).toEqual({ gameId: "game", clientRequestId: expect.any(String) });
    expect(JSON.parse(vi.mocked(api).mock.calls[1][1]!.body as string)).toEqual({ sequence: 1, paused: true });
  });
});
