"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { a4Placement, getImageSize, MAX_FILE_BYTES, MAX_FILES, MAX_TOTAL_BYTES } from "./model";

type Item = { key: number; file: File };
type Download = { url: string; pages: number };
const smallButton = "rounded-md border bg-white hover:bg-amber-50 focus-visible:outline-2 disabled:opacity-40";

async function pagePixels(file: File) {
  // Native image decoding respects a phone photo's EXIF orientation.
  const url = URL.createObjectURL(file);
  const img = new Image();
  const canvas = document.createElement("canvas");
  try {
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Impossible de préparer cette image.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Image illisible.")), "image/jpeg", .91));
    return { data: await blob.arrayBuffer(), width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = 0;
    canvas.height = 0;
  }
}

export default function ImagesVersPdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [download, setDownload] = useState<Download | null>(null);
  const nextId = useRef(0);

  useEffect(() => { return () => { if (download) URL.revokeObjectURL(download.url); }; }, [download]);

  function update(next: Item[]) {
    setDownload(null); setError(""); setStatus(""); setItems(next);
  }
  async function add(files: File[]) {
    if (!files.length) return;
    setError("");
    if (items.length + files.length > MAX_FILES) { setError("Choisissez 12 images au maximum."); return; }
    if (files.some(f => f.size > MAX_FILE_BYTES)) { setError("Une image dépasse la limite de 12 Mio."); return; }
    if ([...items.map(i => i.file), ...files].reduce((n,f) => n + f.size, 0) > MAX_TOTAL_BYTES) {
      setError("Les fichiers dépassent ensemble la limite de 36 Mio."); return;
    }
    setBusy(true);
    try {
      for (const f of files) {
        try { getImageSize(new Uint8Array(await f.arrayBuffer())); }
        catch (e) { throw new Error(f.name + " : " + (e instanceof Error ? e.message : "Format illisible.")); }
      }
      update([...items, ...files.map(file => ({ key: nextId.current++, file }))]);
    } catch (e) { setError(e instanceof Error ? e.message : "Impossible de lire la sélection."); }
    finally { setBusy(false); }
  }
  function move(i: number, d: number) {
    const next = [...items];
    [next[i], next[i+d]] = [next[i+d], next[i]];
    update(next); setStatus("Image déplacée en page " + (i+d+1) + ".");
  }
  async function generate() {
    if (busy || !items.length) return;
    setBusy(true); setError(""); setDownload(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      for (const [i, {file}] of items.entries()) {
        setStatus("Préparation de la page " + (i+1) + " sur " + items.length + "…");
        let p: Awaited<ReturnType<typeof pagePixels>>;
        try { p = await pagePixels(file); } catch { throw new Error(file.name + " : image illisible. Retirez-la ou choisissez une autre image."); }
        const {w,h,...box} = a4Placement(p.width,p.height);
        const image = await pdf.embedJpg(p.data);
        pdf.addPage([w,h]).drawImage(image,box);
      }
      const bytes = await pdf.save();
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], {type:"application/pdf"}));
      setDownload({url, pages:items.length}); setStatus("PDF prêt à télécharger.");
    } catch (e) { setError(e instanceof Error ? e.message : "Impossible de créer le PDF."); setStatus(""); }
    finally { setBusy(false); }
  }
  return <>
    <section className="atelier-time"><div className="atelier-wrap">
      <div className="time-kicker"><span className="signal" aria-hidden="true"/> Fiche outil / Documents</div>
      <h1>Images vers PDF</h1>
      <p className="tool-intro">Réunissez vos photos et vos documents photographiés dans un seul PDF A4. Une image par page, dans l’ordre que vous choisissez.</p>
    </div></section>
    <div className="atelier-wrap py-6 md:py-10">
      <section className="tool-panel mx-auto max-w-3xl" aria-labelledby="titre-selection">
        <h2 id="titre-selection">Composer le document</h2>
        <div className="my-5"><label className="block font-semibold" htmlFor="fichiers-images">Ajouter des images JPG ou PNG</label>
        <input id="fichiers-images" disabled={busy} className="mt-2 block w-full min-w-0 max-w-full rounded-lg border p-2 text-sm" type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple aria-describedby="limites-images" onChange={e => { const files = Array.from(e.currentTarget.files ?? []); e.currentTarget.value = ""; void add(files); }}/>
        <p id="limites-images" className="mt-2 text-sm">Jusqu’à 12 images, 12 Mio et 32 mégapixels par image, 36 Mio au total. Aucun envoi de fichier.</p></div>
        {items.length > 0 && <><h3 className="font-semibold">Ordre des pages</h3>
        <ol className="my-3 divide-y rounded-lg border px-3" aria-label="Ordre des pages">{items.map(({key,file}, i) => <li key={key} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="min-w-0 break-all text-sm"><strong>{i+1}.</strong> {file.name}</span>
          <div className="flex flex-wrap gap-1">
            <button type="button" className={smallButton} aria-label={"Monter " + file.name} disabled={busy || i === 0} onClick={() => move(i,-1)}>↑</button>
            <button type="button" className={smallButton} aria-label={"Descendre " + file.name} disabled={busy || i === items.length-1} onClick={() => move(i,1)}>↓</button>
            <button type="button" className={smallButton} aria-label={"Retirer " + file.name} disabled={busy} onClick={() => update(items.filter(x => x.key !== key))}>Retirer</button>
          </div></li>)}</ol></>}
        <button type="button" disabled={busy || !items.length} onClick={() => void generate()} className="mt-2 rounded-md border bg-[var(--apricot)] font-semibold focus-visible:outline-2 disabled:opacity-45">Créer le PDF</button>
        <p role="status" className="mt-3 text-sm">{status}</p>
        {error && <p role="alert" className="mt-3 break-words font-semibold" style={{color:"var(--copper)"}}>{error}</p>}
        {download && <div className="time-output mt-3"><a className="font-bold underline" href={download.url} download="images-assemblees.pdf">Télécharger le PDF ({download.pages} {download.pages === 1 ? "page" : "pages"})</a></div>}
      </section>
      <section className="mx-auto mt-7 max-w-3xl space-y-3"><h2 className="text-xl font-semibold">Comment les images sont-elles imprimées ?</h2>
        <p>Chaque page est au format A4. L’orientation suit celle de l’image, avec une marge de 10 mm et sans recadrage. Les transparences deviennent blanches. Pour limiter le poids du fichier, les images sont enregistrées en JPEG, à 2 200 pixels maximum sur leur grand côté.</p>
        <p>Le PDF contient des images : il ne reconnaît pas le texte et ne le rend pas sélectionnable. Vous avez déjà des PDF ? Utilisez plutôt le <Link className="underline" href="/outils/fusionneur-pdf">fusionneur de PDF</Link>.</p>
      </section>
    </div></>;
}
