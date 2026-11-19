declare global {
  interface Window {
    __TAURI__?: {
      core: {
        invoke<T>(cmd: string, args?: Record<string, string>): Promise<T>;
      };
    };
  }
}
export function command<T>(
  cmd: string,
  args?: Record<string, string>,
): Promise<T> {
  return (
    window.__TAURI__?.core.invoke<T>(cmd, args) ?? Promise.reject("desktop")
  );
}
