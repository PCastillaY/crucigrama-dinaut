import type { Invitation } from "./types";

/** Render all event text locally; no invitation data is sent to an image service. */
export async function invitationImage(invitation: Invitation, date: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");
  const width = 1080, margin = 96, textWidth = width - margin * 2;
  const lines: {text: string; y: number; font: string; color: string}[] = [];
  let y = 110;
  function paragraph(text: string, font: string, color: string, lineHeight: number) {
    ctx!.font = font;
    for (const block of text.split("\n")) {
      let line = "";
      for (const word of block.split(/\s+/)) {
        // Character wrapping also keeps long addresses and Maps URLs inside the card.
        const parts = ctx!.measureText(word).width > textWidth ? Array.from(word) : [word];
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          const separator = i === 0 && line ? " " : "";
          if (ctx!.measureText(line + separator + part).width > textWidth && line) {
            lines.push({text: line, y, font, color}); y += lineHeight; line = part;
          } else line += separator + part;
        }
      }
      lines.push({text: line, y, font, color}); y += lineHeight;
    }
  }
  paragraph("DINAUT / CÍRCULO INTERNO", "24px Arial", "#d5b67a", 38);
  y += 55;
  paragraph("Estás invitado.", "italic 88px Georgia", "#f2efe6", 104);
  y += 20;
  paragraph(invitation.title, "36px Georgia", "#d5b67a", 48);
  y += 20;
  paragraph(invitation.note, "28px Arial", "#d5d9d3", 42);
  for (const [label, value] of [
    ["CUÁNDO", date],
    ["HORA", invitation.time ? invitation.time + " · Hora de Perú" : "Por confirmar"],
    ["DÓNDE", invitation.address || "Dirección por confirmar"],
    ["GOOGLE MAPS", invitation.mapsUrl || "La ubicación se anunciará próximamente."]
  ]) {
    y += 36;
    paragraph(label, "bold 21px Arial", "#d5b67a", 35);
    paragraph(value, "30px Arial", "#f2efe6", 43);
  }
  y += 52;
  paragraph("Esta invitación llegó a ti.", "26px Georgia", "#d5d9d3", 38);
  paragraph("Conserva el misterio.", "italic 32px Georgia", "#d5b67a", 44);
  canvas.width = width; canvas.height = Math.ceil(y + 90);
  ctx.fillStyle = "#101a19"; ctx.fillRect(0, 0, width, canvas.height);
  ctx.strokeStyle = "#766849"; ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, width - 76, canvas.height - 76);
  ctx.textBaseline = "top";
  for (const line of lines) {
    ctx.font = line.font; ctx.fillStyle = line.color;
    ctx.fillText(line.text, margin, line.y);
  }
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error("No se pudo crear la imagen")), "image/png"));
}
