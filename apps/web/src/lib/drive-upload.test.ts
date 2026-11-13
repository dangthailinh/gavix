import { afterEach, describe, expect, it, vi } from "vitest";
import { acknowledgedOffset, fileSha256, uploadToDrive, validateUploadUrl, type UploadTicket } from "./drive-upload";

afterEach(() => vi.unstubAllGlobals());
describe("Drive resumable uploads", () => {
  it("accepts only the fixed HTTPS Google upload endpoint", () => {
    expect(validateUploadUrl("https://www.googleapis.com/upload/drive/v3/files?upload_id=capability")).toContain("upload_id");
    for (const url of ["https://www.googleapis.com.evil.test/upload/drive/v3/files?upload_id=x", "https://token@www.googleapis.com/upload/drive/v3/files?upload_id=x", "http://www.googleapis.com/upload/drive/v3/files?upload_id=x", "https://www.googleapis.com/other?upload_id=x"]) expect(() => validateUploadUrl(url)).toThrow();
  });
  it("uses acknowledged bytes and rejects malformed or impossible ranges", () => {
    expect(acknowledgedOffset(new Response(null, { status: 308, headers: { Range: "bytes=0-255" } }), 512)).toBe(256);
    expect(acknowledgedOffset(new Response(null, { status: 308 }), 512)).toBe(0);
    for (const range of ["bytes=4-9", "bytes=0-999", "bytes=0-x"]) expect(() => acknowledgedOffset(new Response(null, { status: 308, headers: { Range: range } }), 512)).toThrow();
    expect(() => acknowledgedOffset(new Response(null, { status: 404 }), 512)).toThrow("UPLOAD_EXPIRED");
  });
  it("resumes from the server offset without cookies or OAuth headers", async () => {
    const file = new File(["PK-test-game"], "game.zip");
    const ticket = { uploadUrl: "https://www.googleapis.com/upload/drive/v3/files?upload_id=secret", release: { bytes: file.size, sha256: await fileSha256(file) } } as UploadTicket;
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(null, { status: 308, headers: { Range: "bytes=0-3" } })).mockResolvedValueOnce(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    const progress: number[] = [];
    await uploadToDrive(ticket, file, (value) => progress.push(value), new AbortController().signal);
    expect(progress).toEqual([4, file.size]);
    expect(fetcher.mock.calls[1][1]).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", headers: { "Content-Range": `bytes 4-${file.size - 1}/${file.size}` } });
    expect(fetcher.mock.calls[1][1].headers.Authorization).toBeUndefined();
  });
  it("refuses a different file before sending bytes", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    const file = new File(["wrong-file"], "game.zip");
    const ticket = { uploadUrl: "https://www.googleapis.com/upload/drive/v3/files?upload_id=secret", release: { bytes: file.size, sha256: "0".repeat(64) } } as UploadTicket;
    await expect(uploadToDrive(ticket, file, () => {}, new AbortController().signal)).rejects.toThrow("FILE_HASH_MISMATCH");
    expect(fetcher).not.toHaveBeenCalled();
  });
});
