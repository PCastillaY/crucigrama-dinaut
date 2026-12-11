"use client";
import { useEffect, useState } from "react";
import type { Invitation } from "@/lib/types";
import { invitationImage } from "@/lib/invitation-image";

export function InvitationDownload({invitation, date}: {invitation: Invitation; date: string}) {
  const [image, setImage] = useState<{url: string; file: File; share: boolean} | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false, url = "";
    setImage(null); setError("");
    invitationImage(invitation, date).then(blob => {
      if (cancelled) return;
      url = URL.createObjectURL(blob);
      const file = new File([blob], `Invitacion-DINAUT-${invitation.date}.png`, {type: "image/png"});
      setImage({url, file, share: !!navigator.canShare?.({files: [file]})});
    }).catch(() => { if (!cancelled) setError("No se pudo preparar la imagen. Inténtalo de nuevo."); });
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [invitation, date, attempt]);
  async function share() {
    if (!image) return;
    try { await navigator.share({files: [image.file], title: "Invitación DINAUT"}); }
    catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        setError("No se pudo abrir el menú. Puedes usar Descargar invitación.");
    }
  }
  return <div className="invitation-download">
    {image ? <>
      <a className="primary-button" href={image.url} download={image.file.name}>Descargar invitación <span aria-hidden="true">↓</span></a>
      {image.share && <button className="image-share" onClick={share}>Guardar o compartir imagen</button>}
      <p className="download-help">Imagen PNG · Se guardará según la configuración de tu navegador.<span className="ios-download-help"> En iPhone o iPad también puedes usar Compartir para guardarla en Fotos o Archivos.</span></p>
    </> : !error && <p role="status">Preparando imagen…</p>}
    {error && <p role="status">{error} {!image && <button className="image-share" onClick={() => setAttempt(n => n + 1)}>Reintentar</button>}</p>}
  </div>;
}
