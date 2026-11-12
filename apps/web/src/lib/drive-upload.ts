import type { components } from "@gavix/api-contract";

export type GameRelease = components["schemas"]["GameRelease"];
export type ReleasePage = components["schemas"]["GameReleasePage"];
export type UploadTicket = components["schemas"]["GameUploadTicket"];
export type StorageConfig = components["schemas"]["GameStorageConfig"];
export type CreateRelease = components["schemas"]["CreateGameRelease"];

const CHUNK = 8 * 1024 * 1024;
export function validateUploadUrl(value: string) {
  const url = new URL(value);
  if (url.origin !== "https://www.googleapis.com" || url.pathname !== "/upload/drive/v3/files"
    || url.username || url.password || url.hash || !url.searchParams.get("upload_id")) {
    throw new Error("INVALID_UPLOAD_SESSION");
  }
  return url.href;
}
export function acknowledgedOffset(response: Response, total: number): number {
  if (response.status === 200 || response.status === 201) return total;
  if (response.status !== 308) throw new Error(response.status === 404 ? "UPLOAD_EXPIRED" : "DRIVE_UPLOAD_FAILED");
  const range = response.headers.get("Range");
  if (!range) return 0;
  const match = /^bytes=0-(\d+)$/.exec(range);
  const end = match ? Number(match[1]) : NaN;
  if (!Number.isSafeInteger(end) || end < 0 || end >= total) throw new Error("INVALID_UPLOAD_RANGE");
  return end + 1;
}
export async function fileSha256(file: Blob) {
  const hash = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
/** No OAuth tokens, platform cookies, localStorage or platform binary proxy. */
export async function uploadToDrive(ticket: UploadTicket, file: File, onProgress: (sent: number) => void, signal: AbortSignal) {
  const url = validateUploadUrl(ticket.uploadUrl);
  if (file.size !== ticket.release.bytes || await fileSha256(file) !== ticket.release.sha256) throw new Error("FILE_HASH_MISMATCH");
  const send = (range: string, body?: Blob) => fetch(url, {
    method: "PUT", headers: { "Content-Range": range, "Content-Type": "application/zip" },
    body, credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", signal,
  });
  const status = () => send(`bytes */${file.size}`).then((response) => acknowledgedOffset(response, file.size));
  let offset = await status();
  let failures = 0;
  onProgress(offset);
  while (offset < file.size) {
    const start = offset;
    const end = Math.min(offset + CHUNK, file.size);
    try {
      const response = await send(`bytes ${start}-${end - 1}/${file.size}`, file.slice(start, end));
      if (response.status >= 500 || response.status === 429) throw new Error("RETRY_UPLOAD");
      offset = acknowledgedOffset(response, file.size);
      if (offset <= start || (offset > end && offset !== file.size)) throw new Error("INVALID_UPLOAD_RANGE");
      failures = 0;
      onProgress(offset);
    } catch (error) {
      if (signal.aborted || ++failures > 3 || (error instanceof Error && ["UPLOAD_EXPIRED", "INVALID_UPLOAD_RANGE", "DRIVE_UPLOAD_FAILED"].includes(error.message))) throw error;
      await new Promise<void>((resolve) => setTimeout(resolve, failures * 500));
      signal.throwIfAborted();
      offset = await status(); // Only trust the server's acknowledged Range after an ambiguous failure.
      onProgress(offset);
    }
  }
}
