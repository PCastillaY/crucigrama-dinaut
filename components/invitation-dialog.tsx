"use client";
import { useEffect, useRef } from "react";
import type { Invitation } from "@/lib/types";
export function InvitationDialog({invitation,open,onClose}:{invitation:Invitation|null;open:boolean;onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el=dialog.current;if(!el)return;
    if(open&&!el.open)el.showModal();
    if(!open&&el.open)el.close();
    if(open){const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=previous;};}
  },[open]);
  const date=invitation?new Intl.DateTimeFormat("es-PE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:invitation.timeZone}).format(new Date(invitation.date+"T12:00:00-05:00")):"";
  return <dialog ref={dialog} className="invitation-dialog" aria-label="Tu invitación DINAUT" onCancel={onClose} onClose={onClose}>
    {invitation && <div className="invitation-content"><button className="close-dialog" onClick={onClose} aria-label="Cerrar invitación">×</button><div className="invitation-emblem" aria-hidden="true">✧</div><span className="eyebrow">EXPEDIENTE DESCIFRADO</span><h2>Estás<br/><em>invitado.</em></h2><h3>{invitation.title}</h3><p>{invitation.note}</p>
    <dl><div><dt>CUÁNDO</dt><dd className="event-date">{date}</dd></div><div><dt>HORA</dt><dd>{invitation.time || "Por confirmar"}{invitation.time && <small> · Hora de Perú</small>}</dd></div><div><dt>DÓNDE</dt><dd>{invitation.address || "Dirección por confirmar"}</dd></div></dl>
    {invitation.mapsUrl ? <a className="primary-button" href={invitation.mapsUrl} target="_blank" rel="noopener noreferrer">Ver ubicación en Google Maps <span aria-hidden="true">↗</span></a>:<div className="map-pending">La ubicación se anunciará próximamente.</div>}
    <p className="invitation-footer">Guarda el secreto. Reserva la fecha.</p></div>}
  </dialog>;
}

