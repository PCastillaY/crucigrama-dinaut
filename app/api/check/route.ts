import { getPublicPuzzle, invitation, validate } from "@/lib/server-puzzle";
export const runtime = "nodejs";
const headers = {"Cache-Control":"no-store"};
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 20000) return Response.json({error:"Solicitud demasiado grande."},{status:413,headers});
  try {
    const raw = await request.text();
    if (raw.length > 20000) return Response.json({error:"Solicitud demasiado grande."},{status:413,headers});
    const body = JSON.parse(raw);
    if (!body || body.puzzleId !== getPublicPuzzle().id) return Response.json({error:"El expediente cambió. Recarga la página para continuar."},{status:409,headers});
    if (!body.entries || typeof body.entries !== "object" || Array.isArray(body.entries) || typeof body.message !== "string" || body.message.length > 100 || Object.values(body.entries).some(v=>typeof v!=="string" || v.length>4)) return Response.json({error:"Datos de juego inválidos."},{status:400,headers});
    const result = validate(body.entries,body.message);
    return Response.json({...result,...(result.solved ? {invitation:invitation()} : {})},{headers});
  } catch { return Response.json({error:"No se pudo leer la respuesta."},{status:400,headers}); }
}

