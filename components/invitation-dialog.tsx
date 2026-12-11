"use client";
import { useEffect, useRef, useState } from "react";
import type { Invitation } from "@/lib/types";
import { InvitationDownload } from "./invitation-download";
export function InvitationDialog({invitation,open,onClose}:{invitation:Invitation|null;open:boolean;onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [opening,setOpening]=useState(true);
  function close() { setOpening(true); onClose(); }
  useEffect(()=>{
    const el=dialog.current;if(!el)return;
    if(open&&!el.open)el.showModal();
    if(!open&&el.open)el.close();
    if(open){
      const previous=document.body.style.overflow;
      document.body.style.overflow="hidden";
      const delay=window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800;
      const timer=window.setTimeout(()=>setOpening(false),delay);
      return()=>{window.clearTimeout(timer);document.body.style.overflow=previous;};
    }
  },[open]);
  const date=invitation?new Intl.DateTimeFormat("es-PE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:invitation.timeZone}).format(new Date(invitation.date+"T12:00:00-05:00")):"";
  useEffect(()=>{
    if(open && !opening) dialog.current?.querySelector<HTMLButtonElement>(".close-dialog")?.focus();
  },[open,opening]);
  return <dialog ref={dialog} className="invitation-dialog" aria-label={opening ? "Abriendo expediente" : "Tu invitación DINAUT"} onCancel={close} onClose={close}>
    {invitation && opening && <div className="opening-sequence"><button className="close-dialog" onClick={close} aria-label="Cerrar expediente">×</button><div className="opening-seal" aria-hidden="true">✧</div><div role="status" aria-live="polite"><span className="eyebrow">CLAVE ACEPTADA</span><h2>Abriendo expediente…</h2></div><div className="opening-track" aria-hidden="true"><span/></div></div>}
    {invitation && !opening && <div className="invitation-content invitation-revealed"><button className="close-dialog" onClick={close} aria-label="Cerrar invitación">×</button><div className="invitation-emblem" aria-hidden="true">✧</div><span className="eyebrow">EXPEDIENTE DESCIFRADO</span><h2>Estás<br/><em>invitado.</em></h2><h3>{invitation.title}</h3><p>{invitation.note}</p>
    <dl><div><dt>CUÁNDO</dt><dd className="event-date">{date}</dd></div><div><dt>HORA</dt><dd>{invitation.time || "Por confirmar"}{invitation.time && <small> · Hora de Perú</small>}</dd></div><div><dt>DÓNDE</dt><dd>{invitation.address || "Dirección por confirmar"}</dd></div></dl>
    {invitation.mapsUrl ? <a className="primary-button" href={invitation.mapsUrl} target="_blank" rel="noopener noreferrer">Ver ubicación en Google Maps <span aria-hidden="true">↗</span></a>:<div className="map-pending">La ubicación se anunciará próximamente.</div>}
    <InvitationDownload invitation={invitation} date={date}/>
    <p className="invitation-footer">Esta invitación llegó a ti. Conserva el misterio.</p></div>}
  </dialog>;
}

