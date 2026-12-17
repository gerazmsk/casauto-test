import { getSession } from "@/lib/auth";
import { buildPhotosPdf, downloadBaseName } from "@/lib/documents";
import { loadInventory } from "@/lib/inventory";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in required." }, { status: 401 });

  const { id } = await context.params;
  const { vehicles } = await loadInventory();
  const vehicle = vehicles.find((item) => item.id === id && item.unitsAvailable > 0);
  if (!vehicle) return Response.json({ error: "Vehicle not found." }, { status: 404 });

  const pdf = await buildPhotosPdf(vehicle);
  const filename = `${downloadBaseName(vehicle)}.pdf`;
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": contentDisposition(filename),
      "Cache-Control": "private, no-store",
    },
  });
}

function contentDisposition(filename: string) {
  const ascii = filename.replace(/[^\w.\- ()]+/g, "") || "download";
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}
