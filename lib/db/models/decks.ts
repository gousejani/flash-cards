import type { DeckVisibility } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export type DeckRecord = {
  id: string;
  name: string;
  visibility: DeckVisibility;
  createdAt: Date | string;
  updatedAt: Date | string;
  isDeleted: boolean;
  tags: string[];
  userId: string;
  description: string;
};

export type CreateDeckInput = {
  name: string;
  visibility: DeckVisibility;
  userId: string;
  description: string;
  tags?: string[];
};

export type UpdateDeckInput = Partial<
  Pick<CreateDeckInput, "name" | "visibility" | "description" | "tags">
>;

export type DeckVisibilityFilter = DeckVisibility | "all";

export interface DeckRepository {
  listByUserId(
    userId: string,
    options?: {
      visibility?: DeckVisibilityFilter;
      limit?: number;
      offset?: number;
    },
  ): Promise<DeckRecord[]>;
  findById(id: string): Promise<DeckRecord | null>;
  create(input: CreateDeckInput): Promise<DeckRecord>;
  update(id: string, input: UpdateDeckInput): Promise<DeckRecord | null>;
  softDelete(id: string): Promise<boolean>;
  getPublicDecks(): Promise<DeckRecord[]>;
}

class PrismaDeckRepository implements DeckRepository {
  async listByUserId(
    userId: string,
    options?: {
      visibility?: DeckVisibilityFilter;
      limit?: number;
      offset?: number;
    },
  ): Promise<DeckRecord[]> {
    const visibility = options?.visibility ?? "all";

    return prisma.deck.findMany({
      where: {
        userId,
        isDeleted: false,
        ...(visibility !== "all" ? { visibility } : {}),
      },
      orderBy: { createdAt: "desc" },
      ...(typeof options?.limit === "number" ? { take: options.limit } : {}),
      ...(typeof options?.offset === "number" ? { skip: options.offset } : {}),
    });
  }

  async findById(id: string): Promise<DeckRecord | null> {
    return prisma.deck.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  async create(input: CreateDeckInput): Promise<DeckRecord> {
    return prisma.deck.create({
      data: {
        name: input.name,
        visibility: input.visibility,
        userId: input.userId,
        description: input.description,
        tags: input.tags ?? [],
      },
    });
  }

  async update(id: string, input: UpdateDeckInput): Promise<DeckRecord | null> {
    const existingDeck = await prisma.deck.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });

    if (!existingDeck) {
      return null;
    }

    return prisma.deck.update({
      where: { id },
      data: input,
    });
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await prisma.deck.updateMany({
      where: {
        id,
        isDeleted: false,
      },
      data: {
        isDeleted: true,
      },
    });

    return result.count > 0;
  }

  async getPublicDecks(): Promise<DeckRecord[]> {
    return prisma.deck.findMany({
      where: {
        isDeleted: false,
        visibility: "public"
      },
      orderBy: { createdAt: "desc" },
    });
  }
}

let deckRepositoryInstance: DeckRepository | null = null;

export function getDeckRepository(): DeckRepository {
  if (deckRepositoryInstance) {
    return deckRepositoryInstance;
  }

  deckRepositoryInstance = new PrismaDeckRepository();
  return deckRepositoryInstance;
}

export function serializeDeck(deck: DeckRecord) {
  return {
    ...deck,
    createdAt: new Date(deck.createdAt).toISOString(),
    updatedAt: new Date(deck.updatedAt).toISOString(),
  };
}
