import type { components } from "../../packages/api-contract/generated.js";
export type PlaySession = components["schemas"]["PlaySession"];
export type AchievementAward = components["schemas"]["AchievementAward"];
export class GavixError extends Error { code: string; status: number; constructor(code: string, status: number); }
export class GavixGameServer {
  constructor(options: { origin: string; serverKey: string; fetch?: typeof fetch; timeoutMs?: number });
  exchange(code: string, clientRequestId?: string): Promise<{ sessionToken: string; session: PlaySession }>;
  /** @deprecated PC tracking is deferred. HTML5 browser sessions own their clock; server heartbeat returns 409. */
  heartbeat(sessionToken: string, sequence: number, paused?: boolean): Promise<PlaySession>;
  progress(sessionToken: string, event: { eventId: string; achievementKey: string; value: number }): Promise<AchievementAward>;
  end(sessionToken: string): Promise<void>;
}
