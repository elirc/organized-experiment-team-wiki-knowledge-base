import { PageStatus, WorkspaceRole } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function findActorById(actorId: string) {
  return prisma.user.findUnique({
    where: { id: actorId },
    include: {
      memberships: {
        include: {
          space: true
        }
      }
    }
  });
}

export async function listAccessibleSpaces(actorId: string) {
  const actor = await findActorById(actorId);

  return prisma.space.findMany({
    where:
      actor?.workspaceRole === WorkspaceRole.ADMIN
        ? undefined
        : {
            members: {
              some: {
                userId: actorId
              }
            }
          },
    include: {
      members: {
        include: {
          user: true
        }
      },
      pages: {
        include: {
          tags: {
            include: {
              tag: true
            }
          },
          updatedBy: true
        },
        orderBy: {
          updatedAt: "desc"
        }
      }
    },
    orderBy: {
      name: "asc"
    }
  });
}

export async function findSpaceBySlug(spaceSlug: string) {
  return prisma.space.findUnique({
    where: { slug: spaceSlug },
    include: {
      members: {
        include: {
          user: true
        }
      },
      pages: {
        include: {
          tags: {
            include: {
              tag: true
            }
          },
          updatedBy: true,
          createdBy: true
        },
        orderBy: {
          updatedAt: "desc"
        }
      }
    }
  });
}

export async function findPageBySpaceAndSlug(spaceSlug: string, pageSlug: string) {
  return prisma.page.findFirst({
    where: {
      slug: pageSlug,
      space: {
        slug: spaceSlug
      }
    },
    include: {
      space: {
        include: {
          members: {
            include: {
              user: true
            }
          }
        }
      },
      createdBy: true,
      updatedBy: true,
      tags: {
        include: {
          tag: true
        }
      },
      revisions: {
        include: {
          createdBy: true
        },
        orderBy: {
          versionNumber: "desc"
        }
      },
      comments: {
        include: {
          author: true
        },
        orderBy: {
          createdAt: "desc"
        }
      },
      reviewRequests: {
        include: {
          requestedBy: true,
          resolvedBy: true
        },
        orderBy: {
          requestedAt: "desc"
        }
      }
    }
  });
}

export async function findPageById(pageId: string) {
  return prisma.page.findUnique({
    where: { id: pageId },
    include: {
      space: {
        include: {
          members: {
            include: {
              user: true
            }
          }
        }
      },
      tags: {
        include: {
          tag: true
        }
      },
      createdBy: true,
      updatedBy: true,
      reviewRequests: true,
      revisions: {
        orderBy: {
          versionNumber: "desc"
        }
      }
    }
  });
}

export async function listRecentActivity(actorId: string, limit = 8) {
  const actor = await findActorById(actorId);
  const accessibleSpaceIds =
    actor?.workspaceRole === WorkspaceRole.ADMIN
      ? undefined
      : actor?.memberships.map((membership) => membership.spaceId) ?? [];

  return prisma.activityEvent.findMany({
    where:
      actor?.workspaceRole === WorkspaceRole.ADMIN
        ? undefined
        : {
            OR: [{ spaceId: { in: accessibleSpaceIds } }, { spaceId: null }]
          },
    include: {
      actor: true,
      page: true,
      space: true
    },
    orderBy: {
      createdAt: "desc"
    },
    take: limit
  });
}

export async function listVisibleFeaturedPages(actorId: string) {
  const actor = await findActorById(actorId);
  const accessibleSpaceIds =
    actor?.workspaceRole === WorkspaceRole.ADMIN
      ? undefined
      : actor?.memberships.map((membership) => membership.spaceId) ?? [];

  return prisma.page.findMany({
    where: {
      isFeatured: true,
      ...(actor?.workspaceRole === WorkspaceRole.ADMIN
        ? {}
        : {
            spaceId: {
              in: accessibleSpaceIds
            }
          })
    },
    include: {
      space: true,
      tags: {
        include: {
          tag: true
        }
      },
      updatedBy: true
    },
    orderBy: {
      updatedAt: "desc"
    },
    take: 6
  });
}

export async function listPagesNeedingReview(actorId: string) {
  const actor = await findActorById(actorId);
  const accessibleSpaceIds =
    actor?.workspaceRole === WorkspaceRole.ADMIN
      ? undefined
      : actor?.memberships
          .filter((membership) => membership.role !== "VIEWER")
          .map((membership) => membership.spaceId) ?? [];

  return prisma.page.findMany({
    where: {
      status: PageStatus.IN_REVIEW,
      ...(actor?.workspaceRole === WorkspaceRole.ADMIN
        ? {}
        : {
            spaceId: {
              in: accessibleSpaceIds
            }
          })
    },
    include: {
      space: true,
      updatedBy: true,
      tags: {
        include: {
          tag: true
        }
      },
      reviewRequests: {
        where: {
          status: "PENDING"
        },
        include: {
          requestedBy: true
        }
      }
    },
    orderBy: {
      updatedAt: "desc"
    }
  });
}

export async function searchPages(actorId: string, query: string) {
  const actor = await findActorById(actorId);
  const accessibleSpaceIds =
    actor?.workspaceRole === WorkspaceRole.ADMIN
      ? undefined
      : actor?.memberships.map((membership) => membership.spaceId) ?? [];

  return prisma.page.findMany({
    where: {
      ...(actor?.workspaceRole === WorkspaceRole.ADMIN
        ? {}
        : {
            spaceId: {
              in: accessibleSpaceIds
            }
          }),
      OR: [
        {
          title: {
            contains: query
          }
        },
        {
          summary: {
            contains: query
          }
        },
        {
          content: {
            contains: query
          }
        }
      ]
    },
    include: {
      space: true,
      tags: {
        include: {
          tag: true
        }
      },
      updatedBy: true
    },
    orderBy: {
      updatedAt: "desc"
    },
    take: 20
  });
}
