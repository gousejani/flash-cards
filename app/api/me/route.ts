import { NextResponse } from "next/server";

import { getBearerToken } from "@/lib/auth";
import { createDbContext } from "@/lib/db/db";
import { sanitizeUser } from "@/lib/db/models/users";
import { AppRouteRequest, withRoute } from "@/lib/route-handler";

export const GET = withRoute(me);

async function me(request: AppRouteRequest) {
  const token = getBearerToken(request.headers.get("authorization"));
  const db = createDbContext();
  const user = await db.users.findById(request.userId!);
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
