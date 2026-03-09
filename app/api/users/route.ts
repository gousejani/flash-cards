import { NextResponse } from "next/server";

import { hashPassword } from "@/lib/auth";
import { createDbContext } from "@/lib/db/db";
import { sanitizeUser } from "@/lib/db/models/users";
import { withRoute } from "@/lib/route-handler";

type CreateUserBody = {
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
};

export const POST = withRoute(createUser);

export async function createUser(request: Request) {
  let body: CreateUserBody;

  try {
    body = (await request.json()) as CreateUserBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (
    !body.username ||
    !body.firstName ||
    !body.lastName ||
    !body.email ||
    !body.password
  ) {
    return NextResponse.json(
      { error: "username, firstName, lastName, email and password are required" },
      { status: 400 },
    );
  }

  const db = createDbContext();

  const existingUsername = await db.users.findByUsername(body.username);
  if (existingUsername) {
    return NextResponse.json(
      { error: "Username already exists" },
      { status: 409 },
    );
  }

  const existingEmail = await db.users.findByEmail(body.email);
  if (existingEmail) {
    return NextResponse.json(
      { error: "Email already exists" },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(body.password);

  const user = await db.users.create({
    username: body.username,
    firstName: body.firstName,
    lastName: body.lastName,
    email: body.email,
    passwordHash,
  });

  return NextResponse.json(
    {
      data: sanitizeUser(user),
    },
    { status: 201 },
  );
}
