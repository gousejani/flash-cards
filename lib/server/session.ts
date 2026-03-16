
import { cookies } from "next/headers";
import { verifyToken } from "../auth";
export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  const payload = token ? verifyToken(token) : null;

  return payload?.user ?? null;
}