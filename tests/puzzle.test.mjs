import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {compilePuzzle, normalize, publicPuzzle, checkSolution} from "../lib/puzzle.mjs";
const puzzle=JSON.parse(fs.readFileSync(new URL("../content/generated.json",import.meta.url),"utf8"));
const answers=Object.fromEntries(puzzle.cells.map(c=>[c.id,c.answer]));
test("las ocho palabras conservan las posiciones de la referencia",()=>{
 const expected={v1:"ALBERTO",v3:"ELVIS",v4:"QUIROZ",v5:"MARIA",h2:"LISETH",h3:"BARDALES",h5:"ALVIS",h6:"INNOVACION"};
 for(const w of puzzle.words) assert.equal(w.cells.map(id=>answers[id]).join(""),expected[w.id]);
});
test("las nueve referencias forman ESTAS INVITADO",()=>{assert.equal(puzzle.cells.filter(c=>c.secret).length,9);assert.equal(puzzle.message,"ESTASINVITADO");});
test("solo ambas soluciones correctas desbloquean",()=>{
 assert.equal(checkSolution(puzzle,answers,"Estás invitado").solved,true);
 assert.equal(checkSolution(puzzle,answers,"").solved,false);
 assert.equal(checkSolution(puzzle,{},"ESTASINVITADO").solved,false);
 const result=checkSolution(puzzle,{...answers,D8:"X"},"ESTASINVITADO");
 assert.equal(result.solved,false);assert.deepEqual(result.wrong,["D8"]);
});
test("la proyección pública no entrega las respuestas ni el mensaje",()=>{
 const safe=publicPuzzle(puzzle);assert.equal("message" in safe,false);
 assert.ok(safe.cells.every(c=>!("answer" in c)));
});
test("normaliza acentos, espacios y minúsculas",()=>assert.equal(normalize(" estás invitado! "),"ESTASINVITADO"));
test("un error en la hoja impide publicar contenido incompleto",()=>{
 const layout=JSON.parse(fs.readFileSync(new URL("../content/layout.json",import.meta.url),"utf8"));
 assert.throws(()=>compilePuzzle(layout,{}),/Falta pista/);
});

