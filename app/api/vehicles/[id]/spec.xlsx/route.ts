import { getSession } from "@/lib/auth";
import { buildSpecWorkbook, downloadBaseName } from "@/lib/documents";
import { loadInventory } from "@/lib/inventory";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in required." }, { status: 401 });

  const { id } = await context.params;
  const { vehicles } = await loadInventory();
  const vehicle = vehicles.find((item) => item.id === id && item.unitsAvailable > 0);
  if (!vehicle) return Response.json({ error: "Vehicle not found." }, { status: 404 });

  const file = await buildSpecWorkbook(vehicle);
  const filename = `${downloadBaseName(vehicle)}.xlsx`;
  const ascii = filename.replace(/[^\w.\- ()]+/g, "") || "download.xlsx";
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
