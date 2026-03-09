import { NextResponse } from "next/server";

import { createToken, verifyPassword } from "@/lib/auth";
import { createDbContext } from "@/lib/db/db";
import { sanitizeUser } from "@/lib/db/models/users";
import { withRoute } from "@/lib/route-handler";

type LoginBody = {
  username?: string;
  password?: string;
};
export const POST = withRoute(login, { isPublic: true });

async function login(request: Request) {
  let body: LoginBody;

  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.username || !body.password) {
    return NextResponse.json(
      { error: "username and password are required" },
      { status: 400 },
    );
  }

  const db = createDbContext();
  const user = await db.users.findByUsername(body.username);
  const isPasswordValid = user
    ? await verifyPassword(body.password, user.passwordHash)
    : false;
  if (!user || !isPasswordValid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  if (user.isDeleted) {
    return NextResponse.json({ error: "User is deleted" }, { status: 403 });
  }

  const token = createToken(user.id, user.email);
  return NextResponse.json({
    token,
    user: sanitizeUser(user),
  });
}
