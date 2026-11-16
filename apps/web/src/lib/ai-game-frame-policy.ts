import { aiGameIdPattern, validAiPolicy } from "./ai-games";

export async function aiGameFrameSources(pathname: string, platformHost: string, apiOrigin: string): Promise<string> {
  const publicPath = new RegExp(`^/(?:vi|en)/ai-games/(${aiGameIdPattern})/?$`).exec(pathname);
  const id = publicPath?.[1];
  if (!id) return "";
  try {
    const headers = new Headers({ Accept: "application/json" });
    const response = await fetch(`${apiOrigin}/api/v1/ai-games/${id}/embed-policy`, {
      headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return "";
    const policy: unknown = await response.json();
    return validAiPolicy(policy, platformHost) ? ` ${policy.origins.join(" ")}` : "";
  } catch { return ""; }
}
