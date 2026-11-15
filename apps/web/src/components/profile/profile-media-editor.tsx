"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { ApiError } from "@/lib/api";
import { validateProfileImage, type ProfileSettings } from "@/lib/profile";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { StudioDialog } from "../studio-dialog";
import { ProfileFailure } from "./profile-ui";

export function ProfileMediaEditor({ settings, locale, disabled, save, dirty }: { settings: ProfileSettings; locale: Locale; disabled: boolean;
  save: (slot: "avatar" | "banner", file?: File) => Promise<ProfileSettings>; dirty: (value: boolean) => void;
}) {
  const t = profileWords(locale), [selection, setSelection] = useState<{ slot: "avatar" | "banner"; file: File; url: string }>();
  const [remove, setRemove] = useState<"avatar" | "banner">(), [error, setError] = useState<unknown>(), [message, setMessage] = useState(""), [pending, setPending] = useState(false);
  useEffect(() => () => { if (selection) URL.revokeObjectURL(selection.url); }, [selection]);
  async function choose(slot: "avatar" | "banner", file?: File) {
    if (!file) return;
    setError(undefined); setMessage("");
    if (!validateProfileImage(file)) { setError(new ApiError("IMAGE_FORMAT_UNSUPPORTED", 422)); return; }
    try {
      const bitmap = await createImageBitmap(file);
      const allowed = bitmap.width <= 4096 && bitmap.height <= 4096 && bitmap.width * bitmap.height <= 8_000_000;
      bitmap.close();
      if (!allowed) throw new Error("dimensions");
      setSelection({ slot, file, url: URL.createObjectURL(file) }); dirty(true);
    } catch { setError(new ApiError("IMAGE_DIMENSIONS_LIMIT", 422)); }
  }
  async function submit(slot: "avatar" | "banner", file?: File) {
    setPending(true); setError(undefined); setMessage("");
    try { await save(slot, file); setSelection(undefined); setRemove(undefined); dirty(false); setMessage(file ? t.imageSaved : t.imageRemoved); }
    catch (error) { setError(error); } finally { setPending(false); }
  }
  return <section id="profile-images" className="profile-panel"><h2>{t.appearance}</h2><p className="muted">{t.imageHelp}</p>
    <div className="profile-media-grid">{(["avatar", "banner"] as const).map(slot => {
      const source = selection?.slot === slot ? selection.url : settings[slot === "avatar" ? "avatarUrl" : "bannerUrl"];
      return <div className="profile-media-editor" key={slot}><h3>{t[slot]}</h3>
        <div className={`profile-image-preview ${slot}`}>{source ? <img src={source} alt={t[slot]} /> : <ImagePlus aria-hidden size={32} />}</div>
        <label className="button secondary profile-file-button">{t.upload}<input type="file" accept="image/png,image/jpeg" aria-label={t[slot]} disabled={disabled || pending}
          onChange={event => { void choose(slot, event.target.files?.[0]); event.target.value = ""; }} /></label>
        {settings[slot === "avatar" ? "avatarUrl" : "bannerUrl"] && <button className="button ghost" disabled={disabled || pending} onClick={() => setRemove(slot)}>{t.removeImage}</button>}
      </div>;
    })}</div>
    {selection && <div className="profile-media-pending"><p>{selection.file.name} · {t.imageSelected}</p><div className="profile-actions">
      <button className="button primary" disabled={disabled || pending} onClick={() => void submit(selection.slot, selection.file)}>{pending ? t.saving : t.save}</button>
      <button className="button secondary" disabled={disabled || pending} onClick={() => { setSelection(undefined); dirty(false); }}>{t.cancel}</button>
    </div></div>}
    {error !== undefined && <ProfileFailure locale={locale} error={error} />}
    {message && <p className="notice success" role="status">{message}</p>}
    <StudioDialog open={!!remove} title={t.removeImage} closeLabel={t.close} onClose={() => { if (!pending) setRemove(undefined); }}>
      {error !== undefined && <ProfileFailure locale={locale} error={error} />}<div className="profile-actions"><button className="button secondary" disabled={pending} onClick={() => setRemove(undefined)}>{t.cancel}</button>
        <button className="button primary" disabled={pending} onClick={() => { if (remove) void submit(remove); }}>{pending ? t.saving : t.confirm}</button></div>
    </StudioDialog>
  </section>;
}
