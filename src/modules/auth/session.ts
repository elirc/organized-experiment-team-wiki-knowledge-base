import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { AppNotFoundError } from "@/lib/errors";

const ACTOR_COOKIE = "kb-actor-id";

export async function listActors() {
  return prisma.user.findMany({
    orderBy: {
      name: "asc"
    }
  });
}

export async function getCurrentActor() {
  const cookieStore = await cookies();
  const actorId = cookieStore.get(ACTOR_COOKIE)?.value;

  const actor =
    (actorId
      ? await prisma.user.findUnique({
          where: { id: actorId },
          include: {
            memberships: {
              include: {
                space: true
              }
            }
          }
        })
      : null) ??
    (await prisma.user.findFirst({
      orderBy: {
        createdAt: "asc"
      },
      include: {
        memberships: {
          include: {
            space: true
          }
        }
      }
    }));

  if (!actor) {
    throw new AppNotFoundError("No users are available. Seed the database first.");
  }

  if (!actorId) {
    cookieStore.set(ACTOR_COOKIE, actor.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/"
    });
  }

  return actor;
}

export async function setCurrentActor(actorId: string) {
  const actor = await prisma.user.findUnique({
    where: { id: actorId }
  });

  if (!actor) {
    throw new AppNotFoundError("Selected user was not found.");
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTOR_COOKIE, actor.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
}
