import { clearSession } from "@/lib/auth";
import { rejectCrossSite } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  await clearSession();
  return Response.json({ ok: true });
}
