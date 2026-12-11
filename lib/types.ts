export type Direction = "across" | "down";
export type PuzzleCell = {id:string; row:number; col:number; secret?:number; starts:{number:number; direction:string}[]; wordIds:string[]};
export type PuzzleWord = {id:string; number:number; direction:string; clue:string; cells:string[]};
export type PublicPuzzle = {id:string; rows:number; cols:number; cells:PuzzleCell[]; words:PuzzleWord[]; messageGroups:number[][]};
export type Invitation = {title:string; date:string; time:string|null; timeZone:string; address:string|null; mapsUrl:string|null; note:string};

