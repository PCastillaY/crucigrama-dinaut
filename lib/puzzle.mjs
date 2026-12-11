export function normalize(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
}
export function position(address) {
  const match = /^([A-Z]+)([1-9]\d*)$/.exec(address);
  if (!match) throw new Error("Celda inválida: " + address);
  return {row: Number(match[2]) - 1, col: [...match[1]].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1};
}
export function address(row, col) {
  let name = ""; for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + (n - 1) % 26) + name;
  return name + (row + 1);
}
export function compilePuzzle(layout, values) {
  const cells = new Map(), ids = new Set(), placements = new Set();
  if (!layout.words?.length) throw new Error("Faltan palabras.");
  const words = layout.words.map(word => {
    if (ids.has(word.id)) throw new Error("ID repetido: " + word.id);
    ids.add(word.id);
    if (!["across", "down"].includes(word.direction) || !Number.isInteger(word.length) || word.length < 2 || word.length > 40) throw new Error("Palabra inválida: " + word.id);
    const clue = String(values[word.clueCell] ?? "").trim(), number = Number(values[word.numberCell]);
    if (!clue || !Number.isInteger(number) || number < 1) throw new Error("Falta pista o número en " + word.clueCell);
    const placement = word.direction + ":" + number;
    if (placements.has(placement)) throw new Error("Número de pista duplicado: " + placement);
    placements.add(placement);
    const start = position(word.start), keys = [];
    for (let i = 0; i < word.length; i++) {
      const row = start.row + (word.direction === "down" ? i : 0), col = start.col + (word.direction === "across" ? i : 0), key = address(row, col);
      // A rich-text subscript such as T3 is an extraction label, not another letter.
      const letter = normalize(values[key]);
      if (letter.length !== 1) throw new Error("Se requiere una letra en " + key + " (" + word.id + ")");
      let cell = cells.get(key);
      if (!cell) { cell = {id:key, row, col, answer:letter, starts:[], wordIds:[]}; cells.set(key,cell); }
      if (cell.answer !== letter || cell.wordIds.some(id => layout.words.find(w => w.id === id).direction === word.direction)) throw new Error("Solapamiento inválido en " + key);
      cell.wordIds.push(word.id);
      if (i === 0) cell.starts.push({number, direction:word.direction});
      keys.push(key);
    }
    return {id:word.id, number, direction:word.direction, clue, cells:keys};
  });
  if (layout.bounds) {
    const start=position(layout.bounds.start), end=position(layout.bounds.end);
    for (let r=start.row;r<=end.row;r++) for(let c=start.col;c<=end.col;c++) {
      const key=address(r,c);
      if(normalize(values[key]) && !cells.has(key)) throw new Error("Letra sin palabra configurada en " + key);
    }
  }
  const markers = Object.entries(layout.secretCells);
  if (markers.length !== 9 || new Set(markers.map(([,v])=>v)).size !== 9) throw new Error("Deben existir nueve casillas secretas distintas.");
  for (const [number, key] of markers) {
    if (!/^[1-9]$/.test(number) || !cells.has(key)) throw new Error("Referencia secreta inválida: " + key);
    cells.get(key).secret = Number(number);
  }
  const groups = layout.messageGroups;
  if (!Array.isArray(groups) || !groups.length || groups.some(g=>!Array.isArray(g) || !g.length)) throw new Error("Mensaje vacío.");
  const sequence = groups.flat();
  if (sequence.some(n=>!Number.isInteger(n) || !layout.secretCells[n])) throw new Error("Número del mensaje sin referencia.");
  const message = sequence.map(n=>cells.get(layout.secretCells[n]).answer).join("");
  const all = [...cells.values()];
  if (all.length > 500) throw new Error("Tablero demasiado grande.");
  const minRow = Math.min(...all.map(c=>c.row)), minCol = Math.min(...all.map(c=>c.col));
  const rows = Math.max(...all.map(c=>c.row)) - minRow + 1, cols = Math.max(...all.map(c=>c.col)) - minCol + 1;
  return {id:layout.id, rows, cols, words, cells:all.map(c=>({...c,row:c.row-minRow,col:c.col-minCol})), messageGroups:groups, message};
}
export function publicPuzzle(puzzle) {
  const {message, ...safe} = puzzle;
  return {...safe, cells:puzzle.cells.map(({answer, ...cell})=>cell)};
}
export function checkSolution(puzzle, entries, message) {
  const wrong = puzzle.cells.filter(c => normalize(entries?.[c.id]) !== c.answer).map(c=>c.id);
  const correctWords = puzzle.words.filter(w=>w.cells.every(id=>!wrong.includes(id))).map(w=>w.id);
  return {solved:wrong.length===0 && normalize(message)===puzzle.message, crosswordCorrect:wrong.length===0, messageCorrect:normalize(message)===puzzle.message, wrong, correctWords};
}

