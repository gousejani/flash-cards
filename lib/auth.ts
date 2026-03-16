import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { UserPublic } from "./db/models/users";

type JwtPayload = {
  sub: string;
  user: UserPublic;
  iat: number;
  exp: number;
};

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-only-change-this-secret";
const JWT_TTL_SECONDS = Number(process.env.JWT_TTL_SECONDS) || 60 * 60;
const SCRYPT_KEY_LENGTH = 64;
const scryptAsync = promisify(scrypt);

function toBase64Url(value: string): string {
  return Buffer.from(value).toString("base64url");
}

function fromBase64Url(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(data: string): string {
  return createHmac("sha256", JWT_SECRET).update(data).digest("base64url");
}

export function createToken(sub: string, user: UserPublic): string {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const payload: JwtPayload = {
    sub,
    user,
    iat: nowInSeconds,
    exp: nowInSeconds + JWT_TTL_SECONDS,
  };

  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = toBase64Url(JSON.stringify(payload));
  const signature = sign(`${header}.${body}`);

  return `${header}.${body}.${signature}`;
}

export function verifyToken(token: string): JwtPayload | null {
  const [header, body, signature] = token.split(".");
  if (!header || !body || !signature) {
    return null;
  }

  const expectedSignature = sign(`${header}.${body}`);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const parsedPayload = JSON.parse(fromBase64Url(body)) as JwtPayload;
    const nowInSeconds = Math.floor(Date.now() / 1000);
    if (parsedPayload.exp <= nowInSeconds) {
      return null;
    }
    return parsedPayload;
  } catch {
    return null;
  }
}

export function getBearerToken(
  authorizationHeader: string | null,
): string | null {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(
    password,
    salt,
    SCRYPT_KEY_LENGTH,
  )) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  if (!storedHash.startsWith("scrypt$")) {
    return false;
  }

  const [, salt, hashHex] = storedHash.split("$");
  if (!salt || !hashHex) {
    return false;
  }

  const derivedKey = (await scryptAsync(
    password,
    salt,
    SCRYPT_KEY_LENGTH,
  )) as Buffer;
  const expectedBuffer = Buffer.from(hashHex, "hex");

  if (derivedKey.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(derivedKey, expectedBuffer);
}
