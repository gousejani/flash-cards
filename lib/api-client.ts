type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

type QueryValue = string | number | boolean | undefined | null;

type RequestOptions = {
  token?: string;
  headers?: HeadersInit;
  signal?: AbortSignal;
  baseUrl?: string;
};

type RequestWithBody = RequestOptions & {
  body?: unknown;
};

type ApiErrorPayload = {
  error?: string;
  message?: string;
};

export class ApiError extends Error {
  status: number;
  payload?: unknown;

  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export type UserPublic = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
};

export type Deck = {
  id: string;
  name: string;
  visibility: "public" | "private";
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  tags: string[];
  userId: string;
  description: string;
  cardCount?: number;
};

export type Card = {
  id: string;
  deckId: string;
  contentFront: unknown;
  contentBack: unknown;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
};

export type CardMeta = {
  deckId: string,
  count: number,
  total: number,
  limit: number,
  offset: number
}

export type LoginResponse = {
  token: string;
  user: UserPublic;
};

function getDefaultBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    process.env.API_BASE_URL ??
    ""
  );
}

function getApiKeyHeaderValue(): string | undefined {
  return process.env.NEXT_PUBLIC_API_KEY ?? process.env.API_KEY;
}

function getAuthTokenFromStorage(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  const token = window.localStorage.getItem("auth_token");
  return token ?? undefined;
}

function buildUrl(
  path: string,
  query?: Record<string, QueryValue>,
  baseUrl?: string,
): string {
  const resolvedBase = baseUrl ?? getDefaultBaseUrl();
  const isAbsolute = path.startsWith("http://") || path.startsWith("https://");
  const url = isAbsolute
    ? new URL(path)
    : new URL(path, resolvedBase || "http://localhost");

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  if (isAbsolute) {
    return url.toString();
  }

  if (!resolvedBase) {
    return `${url.pathname}${url.search}`;
  }

  return url.toString();
}

async function request<T>(
  method: HttpMethod,
  path: string,
  options: RequestWithBody = {},
  query?: Record<string, QueryValue>,
): Promise<T> {
  const url = buildUrl(path, query, options.baseUrl);

  let headers: HeadersInit = {
    ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(options.headers ?? {}),
  };

  const authToken = options.token ?? getAuthTokenFromStorage();
  if (authToken) {
    headers = { ...headers, Authorization: `Bearer ${authToken}` };
  }

  const apiKey = getApiKeyHeaderValue();
  if (apiKey) {
    headers = { ...headers, "x-api-key": apiKey };
  }

  const response = await fetch(url, {
    method,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const rawPayload = (await response.json().catch(() => null)) as ApiErrorPayload | null;

  if (!response.ok) {
    const message =
      rawPayload?.error ??
      rawPayload?.message ??
      `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message, rawPayload);
  }

  return rawPayload as T;
}


export const apiClient = {
  get: <T>(path: string, options?: RequestOptions, query?: Record<string, QueryValue>) =>
    request<T>("GET", path, options, query),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("POST", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("PUT", path, { ...options, body }),
  del: <T>(path: string, options?: RequestOptions) =>
    request<T>("DELETE", path, options),
  auth: {
    login: (username: string, password: string, options?: RequestOptions) =>
      request<LoginResponse>("POST", "/api/login", {
        ...options,
        body: { username, password },
      }),
    me: (options?: RequestOptions) =>
      request<LoginResponse>("GET", "/api/me", { ...options }),
  },
  users: {
    create: (
      body: {
        username: string;
        firstName: string;
        lastName: string;
        email: string;
        password: string;
      },
      options?: RequestOptions,
    ) => request<{ data: UserPublic }>("POST", "/api/users", { ...options, body }),
    getDecks: (
      userId: string,
      params?: {
        visibility?: "public" | "private" | "all";
        limit?: number;
        offset?: number;
      },
      options?: RequestOptions,
    ) =>
      request<{ data: Deck[] }>(
        "GET",
        `/api/users/${userId}/decks`,
        options,
        params
          ? {
            visibility: params.visibility,
            limit: params.limit,
            offset: params.offset,
          }
          : undefined,
      ),
  },
  decks: {
    list: (options?: RequestOptions) =>
      request<{ data: Deck[] }>("GET", "/api/decks", options),
    getById: (
      deckId: string,
      params?: {
        includeCards?: boolean;
        cardsLimit?: number;
        cardsOffset?: number;
      },
      options?: RequestOptions,
    ) =>
      request<{ data: Deck & { cards?: Card[] } }>(
        "GET",
        `/api/decks/${deckId}`,
        options,
        params
          ? {
            includeCards: params.includeCards,
            cardsLimit: params.cardsLimit,
            cardsOffset: params.cardsOffset,
          }
          : undefined,
      ),
    getCards: (
      deckId: string,
      params?: {
        limit?: number;
        offset?: number;
      },
      options?: RequestOptions,
    ) =>
      request<{ data: Card[], meta: CardMeta }>(
        "GET",
        `/api/decks/${deckId}/cards`,
        options,
        params
          ? {
            limit: params.limit,
            offset: params.offset,
          }
          : undefined,
      ),
    create: (
      body: {
        name: string;
        visibility: "public" | "private";
        userId: string;
        description: string;
        tags?: string[];
      },
      options?: RequestOptions,
    ) => request<{ data: Deck }>("POST", "/api/decks", { ...options, body }),
    update: (
      deckId: string,
      body: {
        name?: string;
        visibility?: "public" | "private";
        description?: string;
        tags?: string[];
      },
      options?: RequestOptions,
    ) => request<{ data: Deck }>("PUT", `/api/decks/${deckId}`, { ...options, body }),
    delete: (deckId: string, options?: RequestOptions) =>
      request<{ success: boolean }>("DELETE", `/api/decks/${deckId}`, options),
  },
  cards: {
    list: (params?: { deckId?: string }, options?: RequestOptions) =>
      request<{ data: Card[] }>("GET", "/api/cards", options, params),
    getById: (cardId: string, options?: RequestOptions) =>
      request<{ data: Card }>("GET", `/api/cards/${cardId}`, options),
    create: (
      body: {
        deckId: string;
        contentFront: unknown;
        contentBack: unknown;
        tags?: string[];
      },
      options?: RequestOptions,
    ) => request<{ data: Card }>("POST", "/api/cards", { ...options, body }),
    update: (
      cardId: string,
      body: {
        contentFront?: unknown;
        contentBack?: unknown;
        tags?: string[];
      },
      options?: RequestOptions,
    ) => request<{ data: Card }>("PUT", `/ api / cards / ${cardId} `, { ...options, body }),
    delete: (cardId: string, options?: RequestOptions) =>
      request<{ success: boolean }>("DELETE", `/ api / cards / ${cardId} `, options),
  },
};
