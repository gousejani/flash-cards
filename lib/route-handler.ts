import { NextResponse, NextRequest } from "next/server";

import { verifyToken } from "@/lib/auth";

export type RouteOptions = {
  isPublic?: boolean;
  isLimited?: boolean;
};

export type AppRouteRequest = NextRequest & {
  userId?: string;
};

type MaybePromise<T> = T | Promise<T>;

type RouteHandler<TContext = unknown> = (
  request: AppRouteRequest,
  context: TContext,
) => MaybePromise<Response>;

export function withRoute<TContext = unknown>(
  handler: RouteHandler<TContext>,
  options?: RouteOptions,
) {
  return async (request: NextRequest, context: TContext): Promise<Response> => {
    if (options?.isPublic) {
      return handler(request as AppRouteRequest, context);
    }
    // isLimited is for routes which are both public and private.
    // example: /deck/:deckId
    // decks can be both public and private.
    // Authorization has to be checked in router function
    const isLimited = Boolean(options?.isLimited);

    const token = request.cookies.get("accessToken")?.value;
    if (!token && !isLimited) {
      return NextResponse.json(
        { error: "Missing or invalid Authorization header" },
        { status: 401 },
      );
    }

    const payload = verifyToken(token || "");
    if (!payload && !isLimited) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 },
      );
    }

    const requestWithUser = new Proxy(request, {
      get(target, property, receiver) {
        if (property === "userId") {
          return payload?.sub ?? "";
        }
        return Reflect.get(target, property, receiver);
      },
    }) as AppRouteRequest;

    return handler(requestWithUser, context);
  };
}
