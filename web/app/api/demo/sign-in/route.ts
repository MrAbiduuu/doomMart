import { getAuth } from "@/lib/auth";
import { ensureDemoAccount, getDemoAccount, isDemoRole } from "@/lib/demo-accounts.server";

export async function POST(request: Request) {
  let requestedRole: unknown;

  try {
    ({ role: requestedRole } = await request.json());
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!isDemoRole(requestedRole)) {
    return Response.json({ error: "Unknown demo account." }, { status: 400 });
  }

  const account = getDemoAccount(requestedRole);

  try {
    await ensureDemoAccount(requestedRole);

    const auth = await getAuth();
    const authResponse = await auth.api.signInEmail({
      body: {
        email: account.email,
        password: account.password,
      },
      asResponse: true,
      headers: request.headers,
    });

    if (!authResponse.ok) {
      return Response.json(
        { error: "Could not sign in to the demo account." },
        { status: 401 }
      );
    }

    const response = Response.json({ redirect: account.redirect });
    const headers = authResponse.headers as unknown as { getSetCookie: () => string[] };
    const cookies = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
    for (const cookie of cookies) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch (error) {
    console.error("Demo sign-in failed", error);
    return Response.json(
      { error: "Could not sign in to the demo account." },
      { status: 500 }
    );
  }
}
