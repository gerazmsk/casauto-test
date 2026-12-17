const hits = new Map<string, number[]>();

export function rejectCrossSite(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return Response.json({ error: "This request was blocked." }, { status: 403 });
  }
  if (!site) {
    const origin = request.headers.get("origin");
    if (!origin || origin === "null") {
      return Response.json({ error: "This request was blocked." }, { status: 403 });
    }
  }
  return null;
}

export function rejectRateLimit(request: Request, bucket = "quotes"): Response | null {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = `${bucket}:${forwarded || "local"}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < 15 * 60 * 1000);
  if (recent.length >= 8) {
    return Response.json(
      { error: "Too many requests. Please wait a few minutes or message us on WhatsApp." },
      { status: 429 },
    );
  }
  recent.push(now);
  hits.set(key, recent);
  return null;
}
