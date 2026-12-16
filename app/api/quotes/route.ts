import { saveQuote } from "@/lib/quotes";
import { rejectCrossSite, rejectRateLimit } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request) ?? rejectRateLimit(request);
  if (blocked) return blocked;

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 20_000) {
    return Response.json({ error: "That request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 20_000) {
      return Response.json({ error: "That request is too large." }, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "The form could not be read." }, { status: 400 });
  }

  try {
    const result = await saveQuote(body);
    if ("error" in result) {
      return Response.json({ error: result.error }, { status: 400 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("quote save failed", error instanceof Error ? error.name : "error");
    return Response.json(
      { error: "We couldn't save the request. Please try again." },
      { status: 500 },
    );
  }
}
