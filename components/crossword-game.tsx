"use client";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ClipboardEvent } from "react";
import { normalize } from "@/lib/puzzle.mjs";
import type { PublicPuzzle, PuzzleCell, Invitation } from "@/lib/types";
import { InvitationDialog } from "./invitation-dialog";

export function CrosswordGame({puzzle}:{puzzle:PublicPuzzle}) {
  const [entries,setEntries] = useState<Record<string,string>>({});
  const [message,setMessage] = useState<string[]>(Array(puzzle.messageGroups.flat().length).fill(""));
  const [active,setActive] = useState(puzzle.words[0].id);
  const [wrong,setWrong] = useState<string[]>([]);
  const [correct,setCorrect] = useState<string[]>([]);
  const [status,setStatus] = useState("");
  const [busy,setBusy] = useState(false);
  const [ready,setReady] = useState(false);
  const [invitation,setInvitation] = useState<Invitation|null>(null);
  const [open,setOpen] = useState(false);
  const inputs = useRef<Record<string,HTMLInputElement|null>>({});
  const secretInputs = useRef<(HTMLInputElement|null)[]>([]);
  const word = puzzle.words.find(w=>w.id===active) || puzzle.words[0];
  const storageKey = "dinaut:" + puzzle.id;
  const sequence = puzzle.messageGroups.flat();
  const filled = puzzle.cells.filter(c=>entries[c.id]).length;
  const percent = Math.round(filled / puzzle.cells.length * 100);

  useEffect(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && typeof saved.entries==="object" && saved.entries) {
        setEntries(Object.fromEntries(puzzle.cells.map(c=>[c.id,normalize(saved.entries[c.id]).slice(0,1)])));
        if(Array.isArray(saved.message)) setMessage(sequence.map((_,i)=>normalize(saved.message[i]).slice(0,1)));
      }
    } catch { /* A disabled or full browser store must not prevent playing. */ }
    setReady(true);
  // The puzzle revision is immutable for this page.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[storageKey]);
  useEffect(()=>{
    if (!ready) return;
    try {localStorage.setItem(storageKey,JSON.stringify({entries,message}));} catch {}
  },[entries,message,ready,storageKey]);

  function choose(id:string) {
    setActive(id);
    const selected=puzzle.words.find(w=>w.id===id)!;
    const target=selected.cells.find(c=>!entries[c]) || selected.cells[0];
    inputs.current[target]?.focus();
  }
  function invalidate(ids:string[]) {
    setCorrect(prev=>prev.filter(id=>!puzzle.words.find(w=>w.id===id)?.cells.some(c=>ids.includes(c))));
    setWrong(prev=>prev.filter(id=>!ids.includes(id)));
    setStatus("");
    setInvitation(null);
  }
  function write(cell:PuzzleCell,value:string) {
    const letter=normalize(value).slice(-1);
    setEntries(prev=>({...prev,[cell.id]:letter})); invalidate([cell.id]);
    if(letter) {const i=word.cells.indexOf(cell.id);if(i>=0 && i<word.cells.length-1) inputs.current[word.cells[i+1]]?.focus();}
  }
  function paste(event:ClipboardEvent<HTMLInputElement>,cell:PuzzleCell) {
    event.preventDefault();
    const letters=normalize(event.clipboardData.getData("text"));
    const i=word.cells.indexOf(cell.id), targets=word.cells.slice(Math.max(i,0),Math.max(i,0)+letters.length);
    setEntries(prev=>({...prev,...Object.fromEntries(targets.map((id,j)=>[id,letters[j]]))}));invalidate(targets);
    if(targets.length) inputs.current[targets[targets.length-1]]?.focus();
  }
  function key(event:KeyboardEvent<HTMLInputElement>,cell:PuzzleCell) {
    const offsets:Record<string,[number,number]>={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
    if(offsets[event.key]) {
      event.preventDefault();const [r,c]=offsets[event.key];
      const direction=r ? "down" : "across";
      const related=puzzle.words.find(w=>w.direction===direction && w.cells.includes(cell.id));
      if(related) setActive(related.id);
      const target=puzzle.cells.find(x=>x.row===cell.row+r && x.col===cell.col+c);
      if(target) inputs.current[target.id]?.focus();
    } else if(event.key==="Backspace" && !entries[cell.id]) {
      event.preventDefault();const i=word.cells.indexOf(cell.id);if(i>0) inputs.current[word.cells[i-1]]?.focus();
    } else if(event.key===" " || event.key==="Enter") {
      event.preventDefault();const other=cell.wordIds.find(id=>id!==active);if(other)setActive(other);
    }
  }
  async function check() {
    setBusy(true);setStatus("");
    try {
      const response=await fetch("/api/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({puzzleId:puzzle.id,entries,message:message.join("")})});
      const result=await response.json();
      if(!response.ok) throw new Error(result.error || "No se pudo comprobar el expediente.");
      setWrong(result.wrong.filter((id:string)=>entries[id]));setCorrect(result.correctWords);
      if(result.solved) {setInvitation(result.invitation);setOpen(true);setStatus("Expediente resuelto. Tu invitación está disponible.");}
      else if(result.crosswordCorrect) setStatus("Crucigrama resuelto. Revisa las letras del mensaje secreto.");
      else setStatus(result.wrong.some((id:string)=>entries[id]) ? "Hay letras por revisar, marcadas con un borde rojo. Las casillas vacías también deben completarse." : "Todavía faltan letras en el crucigrama. Sigue las pistas.");
    } catch(error) {setStatus(error instanceof Error ? error.message : "No hay conexión. Tu progreso permanece en este dispositivo.");}
    finally {setBusy(false);}
  }
  function reset() {
    if(!window.confirm("¿Borrar las letras y comenzar de nuevo?")) return;
    setEntries({});setMessage(sequence.map(()=>""));setCorrect([]);setWrong([]);setStatus("");setInvitation(null);setOpen(false);
  }

  return <div className="experience">
    <header className="topbar"><a className="brand" href="/" aria-label="DINAUT, inicio"><span className="brand-mark">D</span>DINAUT<span className="brand-divider"/><span className="brand-sub">CÍRCULO INTERNO</span></a><span className="restricted"><i/> ACCESO POR INVITACIÓN</span></header>
    <main className="page-shell">
      <section className="intro">
        <div><div className="eyebrow"><span/> EXPEDIENTE N.º 017 / DICIEMBRE 2026</div><h1>Algunas invitaciones<br/>se <em>descifran.</em></h1><p>Si conoces a quienes te rodean, ya tienes parte de la respuesta.<br className="desktop-break"/> Sigue las pistas. Descubre lo que hemos preparado.</p></div>
        <div className="seal" aria-hidden="true"><span>DINAUT</span><div className="seal-key">✧</div><span>SOLO PARA TI</span></div>
      </section>
      <ol className="steps" aria-label="Cómo jugar"><li><b>01</b><span>Resuelve el crucigrama</span></li><li><b>02</b><span>Descifra el mensaje</span></li><li><b>03</b><span>Descubre la invitación</span></li></ol>
      <div className="investigation">
        <section className="board-panel" aria-labelledby="board-title">
          <div className="panel-heading"><div><span className="eyebrow">01 / EL CRUCIGRAMA</span><h2 id="board-title">Todo está conectado.</h2></div><span className="paper-tag">{puzzle.words.length} PISTAS</span></div>
          <div className="active-clue" aria-live="polite"><b>{word.number} {word.direction==="down"?"↓":"→"}</b><span>{word.clue}</span><small>{word.cells.length} letras</small></div>
          <p className="mobile-hint">Desliza el tablero para ver todas las casillas ↔</p>
          <div className="board-scroll" tabIndex={0} role="region" aria-label="Tablero del crucigrama. Desliza horizontalmente en pantallas pequeñas.">
            <div className="crossword" style={{gridTemplateColumns:`repeat(${puzzle.cols}, var(--cell-size))`,gridTemplateRows:`repeat(${puzzle.rows}, var(--cell-size))`}}>
              {puzzle.cells.map(cell=><div key={cell.id} className={["cell",cell.secret?"secret-cell":"",word.cells.includes(cell.id)?"selected-word":"",wrong.includes(cell.id)?"wrong-cell":""].join(" ")} style={{gridColumn:cell.col+1,gridRow:cell.row+1}}>
                {cell.starts.length>0 && <span className="clue-number">{cell.starts.map(s=>s.number+(s.direction==="down"?"↓":"→")).join(" ")}</span>}
                <input ref={el=>{inputs.current[cell.id]=el;}} aria-label={`Casilla ${cell.id}${cell.secret?", clave "+cell.secret:""}`} aria-invalid={wrong.includes(cell.id)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={2} value={entries[cell.id]||""} disabled={busy}
                  onFocus={()=>{if(!cell.wordIds.includes(active))setActive(cell.wordIds[0]);}}
                  onClick={()=>{if(cell.wordIds.length>1 && cell.wordIds.includes(active)){const other=cell.wordIds.find(id=>id!==active);if(other)setActive(other);}}}
                  onChange={e=>write(cell,e.target.value)} onKeyDown={e=>key(e,cell)} onPaste={e=>paste(e,cell)}/>
                {cell.secret && <span className="secret-number">{cell.secret}</span>}
              </div>)}
            </div>
          </div>
          <div className="board-legend"><span><i className="gold-square"/> Casilla clave para el mensaje</span><span>Flechas para moverte · Espacio para cambiar dirección</span></div>
          <div className="progress-row"><span>{filled} de {puzzle.cells.length} letras escritas</span><b>{percent}%</b></div><div className="progress-track"><div style={{width:percent+"%"}}/></div>
        </section>
        <aside className="clues-panel" aria-label="Pistas del crucigrama"><div className="clues-heading"><span className="eyebrow">EL ARCHIVO DE PISTAS</span><span>⌕</span></div>
          {(["down","across"] as const).map(direction=><section key={direction}><h3><span>{direction==="down"?"↓":"→"}</span>{direction==="down"?"Verticales":"Horizontales"}</h3><ol>{puzzle.words.filter(w=>w.direction===direction).map(w=><li key={w.id}><button className={active===w.id?"clue active":"clue"} onClick={()=>choose(w.id)} disabled={busy} aria-pressed={active===w.id}><b>{w.number.toString().padStart(2,"0")}</b><span>{w.clue}<small>{w.cells.length} letras {correct.includes(w.id)?" · Correcta ✓":""}</small></span></button></li>)}</ol></section>)}
          <p className="clue-note">Las respuestas están más cerca<br/>de lo que imaginas.</p>
        </aside>
      </div>
      <section className="secret-panel" aria-labelledby="secret-title"><div className="secret-intro"><span className="eyebrow">02 / EL MENSAJE SECRETO</span><h2 id="secret-title">La última pieza del misterio.</h2><p>Cada número corresponde a una casilla dorada.<br/> Escribe sus letras para revelar el mensaje.</p></div>
        <div className="decode-area"><div className="message-groups">{puzzle.messageGroups.map((group,gi)=>{const offset=puzzle.messageGroups.slice(0,gi).flat().length;return <div className="message-word" key={gi}>{group.map((n,j)=>{const index=offset+j;return <label className="message-cell" key={index}><input ref={el=>{secretInputs.current[index]=el;}} aria-label={`Mensaje, posición ${index+1}, clave ${n}`} value={message[index]} maxLength={2} autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={busy}
          onChange={e=>{const value=normalize(e.target.value).slice(-1);setMessage(prev=>prev.map((x,i)=>i===index?value:x));setInvitation(null);setStatus("");if(value)secretInputs.current[index+1]?.focus();}}
          onKeyDown={e=>{if(e.key==="Backspace"&&!message[index])secretInputs.current[index-1]?.focus();if(e.key==="ArrowLeft"){e.preventDefault();secretInputs.current[index-1]?.focus();}if(e.key==="ArrowRight"){e.preventDefault();secretInputs.current[index+1]?.focus();}if(e.key==="Enter")void check();}}
          onPaste={e=>{e.preventDefault();const letters=normalize(e.clipboardData.getData("text"));setMessage(prev=>prev.map((x,i)=>i>=index&&i<index+letters.length?letters[i-index]:x));setInvitation(null);setStatus("");}}/><span>{n}</span></label>;})}</div>;})}</div><div className="decode-actions"><span className="manual-note">Tu intuición tiene la última palabra.</span><button className="primary-button" onClick={()=>void check()} disabled={busy}>{busy?"Comprobando…":"Revelar mi invitación"}<span aria-hidden="true">↗</span></button></div></div>
      </section>
      <div className="feedback" role="status" aria-live="polite">{status}{invitation && !open && <button onClick={()=>setOpen(true)}>Ver invitación</button>}</div>
      <div className="bottom-tools"><span>Tu progreso se guarda en este dispositivo.</span><button onClick={reset} disabled={busy}>Reiniciar expediente</button></div>
    </main><footer><span>DINAUT</span><p>Los mejores momentos empiezan con un poco de misterio.</p><small>EXP. 017</small></footer>
    <InvitationDialog invitation={invitation} open={open} onClose={()=>setOpen(false)}/>
  </div>;
}

