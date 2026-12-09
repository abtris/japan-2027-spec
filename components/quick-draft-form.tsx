"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { readQuickDraft, removeQuickDraft, writeQuickDraft, type QuickDraft } from "../lib/quick-draft";

const types = ["image/jpeg", "image/png", "image/webp"];

function today() {
  const now = new Date();
  const part = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${part(now.getMonth() + 1)}-${part(now.getDate())}`;
}

export function QuickDraftForm({ disabled, onContinue }: { disabled: boolean; onContinue: (draft: QuickDraft) => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [localDate, setLocalDate] = useState("");
  const [saved, setSaved] = useState<QuickDraft>();
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLocalDate(today());
    readQuickDraft().then((draft) => {
      if (mounted) setSaved(draft);
    }).catch(() => {
      if (mounted) { setError(true); setMessage("Tento prohlížeč koncept nedokázal načíst."); }
    }).finally(() => { if (mounted) setBusy(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const place = String(data.get("place") ?? "").trim();
    const note = String(data.get("note") ?? "").trim();
    const file = data.get("photo");
    const photo = file instanceof File && file.name ? file : saved?.photo;
    if (!place || !note || !photo || !types.includes(photo.type) || !photo.size || photo.size > 20 * 1024 * 1024) {
      setError(true);
      setMessage("Doplňte místo, pár vět a jednu fotografii JPEG, PNG nebo WebP do 20 MB.");
      return;
    }
    const draft = { id: crypto.randomUUID(), date: String(data.get("date")), place, note, photo };
    setBusy(true);
    setError(false);
    try {
      await writeQuickDraft(draft);
      form.current?.reset();
      setSaved(draft);
      setDirty(false);
      setMessage("Koncept je uložený v tomto prohlížeči.");
    } catch {
      setError(true);
      setMessage("Koncept se nepodařilo uložit. Zadané údaje zatím zůstaly ve formuláři.");
    } finally { setBusy(false); }
  }

  async function discard() {
    if (!confirm("Smazat uložený koncept z tohoto prohlížeče?")) return;
    setBusy(true);
    setError(false);
    try {
      await removeQuickDraft();
      form.current?.reset();
      setSaved(undefined);
      setDirty(false);
      setMessage("Koncept byl smazán.");
    } catch {
      setError(true);
      setMessage("Koncept se nepodařilo smazat.");
    } finally { setBusy(false); }
  }

  return (
    <details className="quick-draft">
      <summary>Rychlý fotokoncept {saved && <small> · uložený koncept</small>}</summary>
      <p>Jedna fotka, místo a pár vět. Koncept zůstane jen v tomto prohlížeči, nepublikuje se ani nesynchronizuje.</p>
      <form ref={form} key={saved?.id || "empty"} onSubmit={save} onChange={() => setDirty(true)}>
        <fieldset disabled={disabled || busy}>
          <div className="form-grid">
            <label>Datum<input name="date" type="date" required defaultValue={saved?.date ?? localDate} /></label>
            <label>Místo<input name="place" required maxLength={120} defaultValue={saved?.place} /></label>
          </div>
          <label>Pár vět<textarea name="note" required maxLength={320} rows={3} defaultValue={saved?.note} /></label>
          <label>Fotografie<input name="photo" type="file" accept={types.join(",")} required={!saved} />
            <small>{saved ? `Uložená fotka: ${saved.photo.name}. Výběrem ji nahradíte.` : "JPEG, PNG nebo WebP, nejvýše 20 MB."}</small>
          </label>
          <div className="quick-draft__actions">
            <button type="submit">{busy ? "Načítám…" : "Uložit soukromý koncept"}</button>
            {saved && <><button type="button" className="button-secondary" disabled={dirty} onClick={() => onContinue(saved)}>Doplnit v editoru</button>
              <button type="button" className="button-secondary" onClick={discard}>Smazat koncept</button></>}
          </div>
        </fieldset>
        {message && <p className={error ? "form-status form-status--error" : "form-status"} role={error ? "alert" : "status"}>{message}</p>}
      </form>
    </details>
  );
}
