import { getSession } from "@/lib/auth";
import { loadInventory } from "@/lib/inventory";
import { buildSelectionWorkbook } from "@/lib/selection-export";
import { rejectCrossSite, rejectRateLimit } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request) || rejectRateLimit(request, "export");
  if (blocked) return blocked;
  const ids = await readIds(request);
  if (ids instanceof Response) return ids;

  const session = await getSession();
  const { vehicles } = await loadInventory();
  const chosen = ids
    .map((id) => vehicles.find((vehicle) => vehicle.id === id && vehicle.unitsAvailable > 0))
    .filter((vehicle) => vehicle != null);
  if (chosen.length === 0) return Response.json({ error: "Choose at least one vehicle." }, { status: 400 });

  const file = await buildSelectionWorkbook(chosen, Boolean(session));
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="cas-auto-specifications.xlsx"',
      "Cache-Control": "private, no-store",
    },
  });
}

async function readIds(request: Request) {
  const text = await request.text();
  if (text.length > 20_000) return Response.json({ error: "That request is too large." }, { status: 413 });
  try {
    const parsed = JSON.parse(text) as { ids?: unknown };
    if (!Array.isArray(parsed.ids)) return Response.json({ error: "Choose at least one vehicle." }, { status: 400 });
    const ids = [...new Set(parsed.ids.filter((id): id is string => typeof id === "string"))]
      .map((id) => id.trim())
      .filter((id) => /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(id))
      .slice(0, 40);
    if (ids.length === 0) return Response.json({ error: "Choose at least one vehicle." }, { status: 400 });
    return ids;
  } catch {
    return Response.json({ error: "The request could not be read." }, { status: 400 });
  }
}
