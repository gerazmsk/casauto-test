import { createUser, findUserByEmail, startSession, validEmail } from "@/lib/auth";
import { rejectCrossSite, rejectRateLimit } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request) || rejectRateLimit(request, "auth");
  if (blocked) return blocked;

  const body = await readBody(request);
  if (!body) return Response.json({ error: "The form could not be read." }, { status: 400 });
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!validEmail(email)) return Response.json({ error: "Enter a valid email." }, { status: 400 });
  if (password.length < 8 || password.length > 72) {
    return Response.json({ error: "Use a password of 8 to 72 characters." }, { status: 400 });
  }
  if (await findUserByEmail(email)) {
    return Response.json({ error: "An account with that email already exists." }, { status: 409 });
  }

  try {
    const user = await createUser(email, password);
    await startSession(user.id);
    return Response.json({ email: user.email });
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    if (code === "23505") {
      return Response.json({ error: "An account with that email already exists." }, { status: 409 });
    }
    return Response.json({ error: "The account could not be created." }, { status: 500 });
  }
}

async function readBody(request: Request) {
  const text = await request.text();
  if (text.length > 10_000) return null;
  try {
    const parsed = JSON.parse(text) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
