import { NextResponse } from "next/server";

import { getBearerToken, verifyToken } from "@/lib/auth";
import { createDbContext } from "@/lib/db/db";
import { sanitizeUser } from "@/lib/db/models/users";

export async function GET(request: Request) {
  const token = getBearerToken(request.headers.get("authorization"));
  if (!token) {
    return NextResponse.json(
      { error: "Missing or invalid Authorization header" },
      { status: 401 },
    );
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
  }

  const db = createDbContext();
  const user = await db.users.findById(payload.sub);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (user.isDeleted) {
    return NextResponse.json({ error: "User is deleted" }, { status: 403 });
  }

  return NextResponse.json({
    token,
    user: sanitizeUser(user),
  });
}
