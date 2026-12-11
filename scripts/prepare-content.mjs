import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { readSheet } from "read-excel-file/node";
import { compilePuzzle, address } from "../lib/puzzle.mjs";
const root=process.cwd();
const layout=JSON.parse(await fs.readFile(path.join(root,"content/layout.json"),"utf8"));
const input=path.join(root,"content/Crucigrama.xlsx");
const rows=await readSheet(input,{sheet:layout.sheet});
const values={};
rows.forEach((row,r)=>row.forEach((value,c)=>{if(value!==null)values[address(r,c)]=value;}));
const puzzle=compilePuzzle(layout,values);
puzzle.id += "-" + createHash("sha256").update(JSON.stringify(puzzle)).digest("hex").slice(0,12);
await fs.writeFile(path.join(root,"content/generated.json"),JSON.stringify(puzzle,null,2)+"\n");
console.log("Contenido validado: "+puzzle.words.length+" pistas, "+puzzle.cells.length+" casillas y "+puzzle.message.length+" letras en el mensaje.");

