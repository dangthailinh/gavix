declare global {
  interface Window {
    __TAURI__?: {
      core: {
        invoke<T>(cmd: string, args?: Record<string, string | boolean>): Promise<T>;
      };
    };
  }
}
export function command<T>(
  cmd: string,
  args?: Record<string, string | boolean>,
): Promise<T> {
  return (
    window.__TAURI__?.core.invoke<T>(cmd, args) ?? Promise.reject("desktop")
  );
}
