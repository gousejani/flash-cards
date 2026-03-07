import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export type CardRecord = {
  id: string;
  deckId: string;
  contentFront: Prisma.JsonValue;
  contentBack: Prisma.JsonValue;
  tags: string[];
  createdAt: Date | string;
  updatedAt: Date | string;
  isDeleted: boolean;
};

export type CreateCardInput = {
  deckId: string;
  contentFront: Prisma.InputJsonValue;
  contentBack: Prisma.InputJsonValue;
  tags?: string[];
};

export type UpdateCardInput = Partial<
  Pick<CreateCardInput, "contentFront" | "contentBack" | "tags">
>;

export interface CardRepository {
  list(deckId?: string): Promise<CardRecord[]>;
  findById(id: string): Promise<CardRecord | null>;
  create(input: CreateCardInput): Promise<CardRecord>;
  update(id: string, input: UpdateCardInput): Promise<CardRecord | null>;
  softDelete(id: string): Promise<boolean>;
}

class PrismaCardRepository implements CardRepository {
  async list(deckId?: string): Promise<CardRecord[]> {
    return prisma.card.findMany({
      where: {
        isDeleted: false,
        ...(deckId ? { deckId } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string): Promise<CardRecord | null> {
    return prisma.card.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  async create(input: CreateCardInput): Promise<CardRecord> {
    return prisma.card.create({
      data: {
        deckId: input.deckId,
        contentFront: input.contentFront,
        contentBack: input.contentBack,
        tags: input.tags ?? [],
      },
    });
  }

  async update(id: string, input: UpdateCardInput): Promise<CardRecord | null> {
    const existingCard = await prisma.card.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });

    if (!existingCard) {
      return null;
    }

    return prisma.card.update({
      where: { id },
      data: input,
    });
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await prisma.card.updateMany({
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
}

let cardRepositoryInstance: CardRepository | null = null;

export function getCardRepository(): CardRepository {
  if (cardRepositoryInstance) {
    return cardRepositoryInstance;
  }

  cardRepositoryInstance = new PrismaCardRepository();
  return cardRepositoryInstance;
}

export function serializeCard(card: CardRecord) {
  return {
    ...card,
    createdAt: new Date(card.createdAt).toISOString(),
    updatedAt: new Date(card.updatedAt).toISOString(),
  };
}
