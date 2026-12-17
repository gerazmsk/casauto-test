import { findUserByEmail, startSession, validEmail, verifyPassword } from "@/lib/auth";
import { rejectCrossSite, rejectRateLimit } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request) || rejectRateLimit(request, "auth");
  if (blocked) return blocked;

  const text = await request.text();
  if (text.length > 10_000) return Response.json({ error: "The form could not be read." }, { status: 400 });
  let body: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(text) as unknown;
    body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    body = null;
  }
  if (!body) return Response.json({ error: "The form could not be read." }, { status: 400 });

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!validEmail(email) || password.length < 8) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  await startSession(user.id);
  return Response.json({ email: user.email });
}
