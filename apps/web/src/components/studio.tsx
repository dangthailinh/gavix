"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  Download,
  FileArchive,
  Gamepad2,
  ImagePlus,
  Info,
  MonitorPlay,
  Upload,
} from "lucide-react";
import { words, type Locale } from "@/lib/i18n";
import { exportDraft, validateArchive, type GameDraft } from "@/lib/studio";
import { DriveStudio } from "./drive-studio";
import { driveWords } from "@/lib/drive-i18n";

export function Studio({ locale }: { locale: Locale }) {
  const t = driveWords(locale);
  return <><DriveStudio locale={locale} /><details className="content-width local-preparation"><summary>{t.local}</summary><p>{t.localNote}</p><PreparationStudio locale={locale} /></details></>;
}

function PreparationStudio({ locale }: { locale: Locale }) {
  const t = words(locale);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [draft, setDraft] = useState<GameDraft>({
    title: "",
    description: "",
    category: "puzzle",
    aiAssisted: false,
  });
  const [archive, setArchive] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [coverUrl, setCoverUrl] = useState("");
  useEffect(
    () => () => {
      if (coverUrl) URL.revokeObjectURL(coverUrl);
    },
    [coverUrl],
  );
  function next() {
    setError("");
    if (
      step === 0 &&
      (draft.title.trim().length < 2 || draft.description.trim().length < 10)
    ) {
      setError(t.required);
      return;
    }
    if (step === 1 && !archive) {
      setError(t.buildRequired);
      return;
    }
    setStep(step + 1);
  }
  function chooseArchive(file?: File) {
    if (!file) return;
    const problem = validateArchive(file);
    setError(
      problem
        ? { format: t.zipFormat, size: t.zipSize, empty: t.zipEmpty }[problem]
        : "",
    );
    setArchive(problem ? null : file);
  }
  function chooseCover(file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024 ||
      !file.size
    ) {
      setError(t.coverError);
      return;
    }
    setError("");
    setCover(file);
    setCoverUrl(URL.createObjectURL(file));
  }
  function download() {
    const blob = new Blob(
      [JSON.stringify(exportDraft(draft, archive!.name), null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "gavix-game-preparation.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDone(true);
  }
  return (
    <div className="studio-page content-width">
      <div className="page-heading">
        <span className="eyebrow">
          <Code2 size={16} />
          CREATOR STUDIO
        </span>
        <h1>{t.studioTitle}</h1>
        <p>{t.studioSubtitle}</p>
      </div>
      <div className="notice studio-notice">
        <Info size={19} />
        <p>{t.studioNotice}</p>
      </div>
      <div className="studio-layout">
        <aside className="studio-steps">
          <span className="mini-label">{t.newGame}</span>
          {[t.details, t.build, t.preview].map((label, i) => (
            <button
              key={label}
              onClick={() => {
                if (i < step) {
                  setStep(i);
                  setError("");
                }
              }}
              disabled={i > step}
              className={step === i ? "active" : ""}
              aria-current={step === i ? "step" : undefined}
            >
              <span>{i < step ? <Check size={16} /> : `0${i + 1}`}</span>
              <strong>{label}</strong>
            </button>
          ))}
          <div className="studio-help">
            <MonitorPlay size={28} />
            <strong>HTML5 / WebGL</strong>
            <p>{t.noInstall}</p>
          </div>
        </aside>
        <section className="studio-panel">
          <div className="section-heading">
            <h2>{[t.details, t.build, t.preview][step]}</h2>
            <span className="outline-tag">{t.draft}</span>
          </div>
          {error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}
          {step === 0 && (
            <div className="studio-fields">
              <label>
                {t.title} <span aria-hidden="true">*</span>
                <input
                  maxLength={80}
                  minLength={2}
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ ...draft, title: e.target.value })
                  }
                  placeholder={t.titlePlaceholder}
                />
              </label>
              <label>
                {t.description} <span aria-hidden="true">*</span>
                <textarea
                  maxLength={500}
                  rows={4}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  placeholder={t.descriptionPlaceholder}
                />
                <small className="counter">
                  {draft.description.length}/500
                </small>
              </label>
              <label>
                {t.category}
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value })
                  }
                >
                  {(
                    [
                      "action",
                      "adventure",
                      "puzzle",
                      "casual",
                      "simulation",
                    ] as const
                  ).map((genre) => (
                    <option key={genre} value={genre}>
                      {t[genre]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={draft.aiAssisted}
                  onChange={(e) =>
                    setDraft({ ...draft, aiAssisted: e.target.checked })
                  }
                />
                {t.aiAssisted}
              </label>
              <label className="cover-picker">
                <ImagePlus size={22} />
                <span>
                  <strong>{t.cover}</strong>
                  <small>{cover?.name || t.coverHelp}</small>
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => chooseCover(e.target.files?.[0])}
                  aria-label={t.cover}
                />
              </label>
            </div>
          )}
          {step === 1 && (
            <div className="build-step">
              <div
                className={`upload-zone ${archive ? "has-file" : ""}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  chooseArchive(e.dataTransfer.files[0]);
                }}
              >
                {archive ? <FileArchive size={48} /> : <Upload size={48} />}
                <h3>{archive?.name || t.chooseZip}</h3>
                <p>
                  {archive
                    ? `${(archive.size / 1024 / 1024).toFixed(2)} MB`
                    : t.zipHelp}
                </p>
                <label className="button secondary file-button">
                  {archive ? t.replace : t.chooseFile}
                  <input
                    type="file"
                    accept=".zip,application/zip"
                    onChange={(e) => chooseArchive(e.target.files?.[0])}
                  />
                </label>
              </div>
              <p className="file-note">
                <Info size={16} />
                {t.localOnly}
              </p>
            </div>
          )}
          {step === 2 && (
            <div className="preview-step">
              <p className="muted">{t.previewTitle}</p>
              <div className="game-preview">
                <div className="game-preview-cover">
                  {coverUrl ? (
                    <Image
                      unoptimized
                      width={640}
                      height={340}
                      src={coverUrl}
                      alt={draft.title}
                      onError={() => {
                        setCoverUrl("");
                        setError(t.coverError);
                      }}
                    />
                  ) : (
                    <Gamepad2 size={75} strokeWidth={1} />
                  )}
                  <span>{t.upcoming}</span>
                </div>
                <div className="game-preview-info">
                  <h3>{draft.title}</h3>
                  <p>{draft.description}</p>
                  <div className="tags">
                    <span>{t[draft.category as "puzzle"]}</span>
                    <span>HTML5</span>
                    {draft.aiAssisted && <span>AI assisted</span>}
                  </div>
                  <div className="preview-play">
                    <span>{t.free}</span>
                    <button
                      className="button primary"
                      disabled
                      aria-describedby="play-note"
                    >
                      <MonitorPlay size={17} />
                      {t.play}
                    </button>
                  </div>
                  <small id="play-note">{t.playUnavailable}</small>
                </div>
              </div>
              <p className="file-note">
                <Info size={16} />
                {t.previewNote}
              </p>
              {done && (
                <div className="notice success" role="status">
                  <Check size={18} />
                  {t.exportDone}
                </div>
              )}
            </div>
          )}
          <div className="form-actions">
            {step > 0 ? (
              <button
                className="button ghost"
                onClick={() => {
                  setStep(step - 1);
                  setError("");
                }}
              >
                <ArrowLeft size={16} />
                {t.back}
              </button>
            ) : (
              <span className="muted">01 / 03</span>
            )}
            {step < 2 ? (
              <button className="button primary" onClick={next}>
                {t.next}
                <ArrowRight size={17} />
              </button>
            ) : (
              <button className="button primary" onClick={download}>
                <Download size={17} />
                {t.export}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
