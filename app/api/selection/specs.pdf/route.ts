import { getSession } from "@/lib/auth";
import { loadInventory } from "@/lib/inventory";
import { buildSelectionPdf, type SelectionPdfLayout } from "@/lib/selection-export";
import { rejectCrossSite, rejectRateLimit } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request) || rejectRateLimit(request, "export");
  if (blocked) return blocked;
  const text = await request.text();
  if (text.length > 20_000) return Response.json({ error: "That request is too large." }, { status: 413 });
  let ids: string[] = [];
  let layout: SelectionPdfLayout = "one";
  try {
    const parsed = JSON.parse(text) as { ids?: unknown; layout?: unknown };
    if (parsed.layout === "two") layout = "two";
    if (!Array.isArray(parsed.ids)) return Response.json({ error: "Choose at least one vehicle." }, { status: 400 });
    ids = [...new Set(parsed.ids.filter((id): id is string => typeof id === "string"))]
      .map((id) => id.trim())
      .filter((id) => /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(id))
      .slice(0, 40);
  } catch {
    return Response.json({ error: "The request could not be read." }, { status: 400 });
  }
  if (ids.length === 0) return Response.json({ error: "Choose at least one vehicle." }, { status: 400 });

  const session = await getSession();
  const { vehicles } = await loadInventory();
  const chosen = ids
    .map((id) => vehicles.find((vehicle) => vehicle.id === id && vehicle.unitsAvailable > 0))
    .filter((vehicle) => vehicle != null);
  if (chosen.length === 0) return Response.json({ error: "Choose at least one vehicle." }, { status: 400 });

  const pdfLayout: SelectionPdfLayout = layout === "two" && chosen.length > 1 ? "two" : "one";
  const pdf = await buildSelectionPdf(chosen, Boolean(session), pdfLayout);
  const filename = pdfLayout === "two" ? "cas-auto-selected-2-per-page.pdf" : "cas-auto-selected.pdf";
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
