import { getPublicPuzzle } from "@/lib/server-puzzle";
import { CrosswordGame } from "@/components/crossword-game";
export default function Home() { return <CrosswordGame puzzle={getPublicPuzzle()} />; }

