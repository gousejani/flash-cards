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
  console.info("[api/login] login attempt received");
  let body: LoginBody;

  try {
    body = (await request.json()) as LoginBody;
  } catch {
    console.warn("[api/login] invalid JSON body");
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.username || !body.password) {
    console.warn("[api/login] missing required credentials", {
      hasUsername: Boolean(body.username),
      hasPassword: Boolean(body.password),
    });
    return NextResponse.json(
      { error: "username and password are required" },
      { status: 400 },
    );
  }

  const db = createDbContext();
  const user = await db.users.findByUsername(body.username);
  console.info("[api/login] user lookup complete", {
    username: body.username,
    userFound: Boolean(user),
  });

  const isPasswordValid = user
    ? await verifyPassword(body.password, user.passwordHash)
    : false;

  try {

    if (!user || !isPasswordValid) {
      console.warn("[api/login] invalid credentials", {
        username: body.username,
        userFound: Boolean(user),
      });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (user.isDeleted) {
      console.warn("[api/login] blocked deleted user", {
        userId: user.id,
        username: user.username,
      });
      return NextResponse.json({ error: "User is deleted" }, { status: 403 });
    }
    const userPublic = sanitizeUser(user);

    const token = createToken(user.id, userPublic);
    const response = NextResponse.json({
      user: userPublic
    });

    response.cookies.set("accessToken", token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 15
    });

    console.info("[api/login] login succeeded", {
      userId: user.id,
      username: user.username,
      cookieName: "accessToken",
      cookieMaxAgeSeconds: 60 * 15,
    });

    return response

  } catch (error) {
    console.log("[api/login] login failed", { error })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });

  }
}
