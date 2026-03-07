import { prisma } from "@/lib/db/prisma";

export type UserRecord = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  isDeleted: boolean;
};

export type UserPublic = Omit<UserRecord, "passwordHash">;

export interface UserRepository {
  findByUsername(username: string): Promise<UserRecord | null>;
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  create(input: {
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
  }): Promise<UserRecord>;
}

class PrismaUserRepository implements UserRepository {
  async findByUsername(username: string): Promise<UserRecord | null> {
    const normalized = username.trim().toLowerCase();
    return prisma.user.findFirst({
      where: {
        username: {
          equals: normalized,
          mode: "insensitive",
        },
      },
    });
  }

  async findByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    return prisma.user.findFirst({
      where: {
        email: {
          equals: normalized,
          mode: "insensitive",
        },
      },
    });
  }

  async findById(id: string): Promise<UserRecord | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async create(input: {
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
  }): Promise<UserRecord> {
    return prisma.user.create({
      data: {
        username: input.username.trim().toLowerCase(),
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
      },
    });
  }
}

let userRepositoryInstance: UserRepository | null = null;

export function getUserRepository(): UserRepository {
  if (userRepositoryInstance) {
    return userRepositoryInstance;
  }
  userRepositoryInstance = new PrismaUserRepository();
  return userRepositoryInstance;
}

export function sanitizeUser(user: UserRecord): UserPublic {
  return {
    id: user.id,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    createdAt: new Date(user.createdAt).toISOString(),
    updatedAt: new Date(user.updatedAt).toISOString(),
    isDeleted: user.isDeleted,
  };
}
