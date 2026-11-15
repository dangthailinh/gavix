import { api } from "./api";
import type { PlaySession } from "./progression";

/** Serializes heartbeats. A transport retry reuses the same sequence and pause value. */
export class PlayTracker {
  private current?: PlaySession;
  private stopped = false;
  private queue: Promise<void> = Promise.resolve();
  private pending?: { sequence: number; paused: boolean };
  private readonly requestId = crypto.randomUUID();
  constructor(private gameId: string, private update: (session: PlaySession) => void, private fail: (error: unknown) => void) {}
  async start() {
    try {
      this.current = await api<PlaySession>("/me/play-sessions", { method: "POST", body: JSON.stringify({ gameId: this.gameId, clientRequestId: this.requestId }) });
      if (this.stopped) { await this.end(); return; }
      this.update(this.current);
      if (document.hidden) this.heartbeat(true);
    } catch (error) { if (!this.stopped) this.fail(error); }
  }
  heartbeat(paused: boolean) {
    this.queue = this.queue.then(async () => {
      if (!this.current || this.stopped) return;
      try {
        // Retry an uncertain response first, then apply the latest visibility state.
        const pending = this.pending ?? { sequence: this.current.sequence + 1, paused };
        this.pending = pending;
        this.current = await api<PlaySession>(`/me/play-sessions/${this.current.id}/heartbeat`, { method: "POST", body: JSON.stringify(pending) });
        this.pending = undefined;
        if (!this.stopped) this.update(this.current);
        if (pending.paused !== paused) this.heartbeat(paused);
      } catch (error) { if (!this.stopped) this.fail(error); }
    });
  }
  stop() { this.stopped = true; void this.queue.then(() => this.end()); }
  private async end() {
    if (!this.current) return;
    const id = this.current.id; this.current = undefined;
    try { await api(`/me/play-sessions/${id}`, { method: "DELETE", keepalive: true }); }
    catch { /* Expiry reclaims interrupted/logout sessions; never backfill elapsed time. */ }
  }
}
