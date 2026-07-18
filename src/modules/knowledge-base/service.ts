import { PageStatus, ReviewStatus } from "@prisma/client";

import { AppNotFoundError, ForbiddenError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { pickTagColor, slugify, toTagList } from "@/lib/utils";
import {
  canAccessAdmin,
  canCommentOnPage,
  canCreatePage,
  canEditPage,
  canPublishPage,
  canReadPage,
  canReadSpace,
  canRequestReview,
  type AccessContext
} from "@/modules/knowledge-base/policies";
import * as queries from "@/modules/knowledge-base/queries";
import type { PageEditorInput } from "@/modules/knowledge-base/schemas";

function getAccessContext(
  actor: Awaited<ReturnType<typeof queries.findActorById>>,
  spaceMembers: Array<{ userId: string; role: "SPACE_ADMIN" | "CONTRIBUTOR" | "VIEWER" }>
): AccessContext {
  if (!actor) {
    throw new AppNotFoundError("User session not found.");
  }

  const membership = spaceMembers.find((member) => member.userId === actor.id) ?? null;

  return {
    actorId: actor.id,
    spaceRole: membership?.role ?? null,
    workspaceRole: actor.workspaceRole
  };
}

async function ensureUniquePageSlug(spaceId: string, title: string, existingPageId?: string) {
  const baseSlug = slugify(title) || "untitled-page";
  let candidate = baseSlug;
  let suffix = 1;

  while (true) {
    const page = await prisma.page.findFirst({
      where: {
        spaceId,
        slug: candidate,
        ...(existingPageId
          ? {
              id: {
                not: existingPageId
              }
            }
          : {})
      }
    });

    if (!page) {
      return candidate;
    }

    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }
}

async function syncTags(spaceId: string, pageId: string, rawTagNames: string) {
  const tagNames = toTagList(rawTagNames);
  const tags = await Promise.all(
    tagNames.map(async (name) => {
      const existing = await prisma.tag.findFirst({
        where: {
          spaceId,
          name
        }
      });

      if (existing) {
        return existing;
      }

      return prisma.tag.create({
        data: {
          spaceId,
          name,
          color: pickTagColor(name)
        }
      });
    })
  );

  await prisma.pageTag.deleteMany({
    where: {
      pageId
    }
  });

  if (tags.length > 0) {
    await prisma.pageTag.createMany({
      data: tags.map((tag) => ({
        pageId,
        tagId: tag.id
      }))
    });
  }
}

export async function getNavigationData(actorId: string) {
  const spaces = await queries.listAccessibleSpaces(actorId);

  return spaces.map((space) => ({
    id: space.id,
    name: space.name,
    slug: space.slug,
    color: space.color,
    pageCount: space.pages.length,
    draftCount: space.pages.filter((page) => page.status !== PageStatus.PUBLISHED).length
  }));
}

export async function getDashboard(actorId: string) {
  const [spaces, featuredPages, reviewQueue, activity] = await Promise.all([
    queries.listAccessibleSpaces(actorId),
    queries.listVisibleFeaturedPages(actorId),
    queries.listPagesNeedingReview(actorId),
    queries.listRecentActivity(actorId)
  ]);

  return {
    spaces,
    featuredPages,
    reviewQueue,
    activity,
    stats: {
      spaces: spaces.length,
      totalPages: spaces.reduce((sum, space) => sum + space.pages.length, 0),
      draftPages: spaces.reduce(
        (sum, space) =>
          sum + space.pages.filter((page) => page.status !== PageStatus.PUBLISHED).length,
        0
      ),
      pendingReview: reviewQueue.length
    }
  };
}

export async function getSpaceOverview(actorId: string, spaceSlug: string, query?: string) {
  const [actor, space] = await Promise.all([
    queries.findActorById(actorId),
    queries.findSpaceBySlug(spaceSlug)
  ]);

  if (!space) {
    throw new AppNotFoundError("Space not found.");
  }

  const context = getAccessContext(actor, space.members);

  if (!canReadSpace(context)) {
    throw new ForbiddenError();
  }

  const visiblePages = space.pages.filter((page) =>
    canReadPage({ ...context, pageStatus: page.status, authorId: page.createdById })
  );
  const normalizedQuery = query?.trim().toLowerCase();
  const filteredPages = normalizedQuery
    ? visiblePages.filter((page) =>
        [page.title, page.summary, page.content].some((value) =>
          value.toLowerCase().includes(normalizedQuery)
        )
      )
    : visiblePages;

  return {
    actor,
    space,
    context,
    pages: filteredPages,
    metrics: {
      totalPages: visiblePages.length,
      publishedPages: visiblePages.filter((page) => page.status === PageStatus.PUBLISHED).length,
      drafts: visiblePages.filter((page) => page.status === PageStatus.DRAFT).length,
      inReview: visiblePages.filter((page) => page.status === PageStatus.IN_REVIEW).length
    }
  };
}

export async function getPageDetail(actorId: string, spaceSlug: string, pageSlug: string) {
  const [actor, page] = await Promise.all([
    queries.findActorById(actorId),
    queries.findPageBySpaceAndSlug(spaceSlug, pageSlug)
  ]);

  if (!page) {
    throw new AppNotFoundError("Page not found.");
  }

  const context = getAccessContext(actor, page.space.members);
  const withPage = {
    ...context,
    authorId: page.createdById,
    pageStatus: page.status
  };

  if (!canReadPage(withPage)) {
    throw new ForbiddenError();
  }

  return {
    actor,
    page,
    permissions: {
      canEdit: canEditPage(withPage),
      canRequestReview: canRequestReview(withPage),
      canPublish: canPublishPage(withPage),
      canComment: canCommentOnPage(withPage)
    }
  };
}

export async function getPageEditor(actorId: string, spaceSlug: string, pageSlug?: string) {
  const [actor, space] = await Promise.all([
    queries.findActorById(actorId),
    queries.findSpaceBySlug(spaceSlug)
  ]);

  if (!space) {
    throw new AppNotFoundError("Space not found.");
  }

  const context = getAccessContext(actor, space.members);

  if (!canCreatePage(context)) {
    throw new ForbiddenError();
  }

  if (!pageSlug) {
    return {
      actor,
      space,
      page: null
    };
  }

  const page = await queries.findPageBySpaceAndSlug(spaceSlug, pageSlug);

  if (!page) {
    throw new AppNotFoundError("Page not found.");
  }

  const pageContext = {
    ...context,
    pageStatus: page.status,
    authorId: page.createdById
  };

  if (!canEditPage(pageContext)) {
    throw new ForbiddenError();
  }

  return {
    actor,
    space,
    page
  };
}

export async function getSearchResults(actorId: string, query: string) {
  const [actor, results] = await Promise.all([
    queries.findActorById(actorId),
    queries.searchPages(actorId, query)
  ]);

  if (!actor) {
    throw new AppNotFoundError("User session not found.");
  }

  return results.filter((page) => {
    const membership = actor.memberships.find((member) => member.spaceId === page.spaceId) ?? null;
    return canReadPage({
      actorId,
      spaceRole: membership?.role ?? null,
      workspaceRole: actor.workspaceRole,
      pageStatus: page.status,
      authorId: page.createdById
    });
  });
}

export async function getReviewQueue(actorId: string) {
  const [actor, pages] = await Promise.all([
    queries.findActorById(actorId),
    queries.listPagesNeedingReview(actorId)
  ]);

  if (!actor) {
    throw new AppNotFoundError("User session not found.");
  }

  return pages.filter((page) => {
    const membership = actor.memberships.find((member) => member.spaceId === page.spaceId) ?? null;
    return canPublishPage({
      actorId,
      spaceRole: membership?.role ?? null,
      workspaceRole: actor.workspaceRole,
      pageStatus: page.status,
      authorId: page.createdById
    });
  });
}

export async function getAdminOverview(actorId: string) {
  const actor = await queries.findActorById(actorId);

  if (!actor) {
    throw new AppNotFoundError("User session not found.");
  }

  if (!canAccessAdmin({ actorId, spaceRole: null, workspaceRole: actor.workspaceRole })) {
    throw new ForbiddenError();
  }

  const [users, spaces, activity] = await Promise.all([
    prisma.user.findMany({
      include: {
        memberships: {
          include: {
            space: true
          }
        }
      },
      orderBy: {
        name: "asc"
      }
    }),
    prisma.space.findMany({
      include: {
        members: {
          include: {
            user: true
          }
        },
        pages: true
      },
      orderBy: {
        name: "asc"
      }
    }),
    prisma.activityEvent.findMany({
      include: {
        actor: true,
        space: true,
        page: true
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 12
    })
  ]);

  return {
    actor,
    users,
    spaces,
    activity
  };
}

export async function savePage(actorId: string, input: PageEditorInput) {
  const actor = await queries.findActorById(actorId);
  const space = await queries.findSpaceBySlug(input.spaceSlug);

  if (!actor || !space) {
    throw new AppNotFoundError("Unable to save page because the user or space was not found.");
  }

  const context = getAccessContext(actor, space.members);

  if (!canCreatePage(context)) {
    throw new ForbiddenError();
  }

  const page = input.pageId
    ? await queries.findPageById(input.pageId)
    : null;

  if (page) {
    const pageContext = {
      ...context,
      pageStatus: page.status,
      authorId: page.createdById
    };

    if (!canEditPage(pageContext)) {
      throw new ForbiddenError();
    }
  }

  const slug = await ensureUniquePageSlug(space.id, input.title, page?.id);

  const savedPage = await prisma.$transaction(async (tx) => {
    const updatedPage = page
      ? await tx.page.update({
          where: {
            id: page.id
          },
          data: {
            title: input.title,
            slug,
            summary: input.summary,
            content: input.content,
            isFeatured:
              context.spaceRole === "SPACE_ADMIN" || actor.workspaceRole === "ADMIN"
                ? input.isFeatured
                : page.isFeatured,
            status: page.status === PageStatus.PUBLISHED ? PageStatus.DRAFT : page.status,
            updatedById: actor.id
          }
        })
      : await tx.page.create({
          data: {
            spaceId: space.id,
            title: input.title,
            slug,
            summary: input.summary,
            content: input.content,
            status: PageStatus.DRAFT,
            isFeatured:
              context.spaceRole === "SPACE_ADMIN" || actor.workspaceRole === "ADMIN"
                ? input.isFeatured
                : false,
            createdById: actor.id,
            updatedById: actor.id
          }
        });

    const nextVersion = (page?.revisions?.[0]?.versionNumber ?? 0) + 1;

    await tx.pageRevision.create({
      data: {
        pageId: updatedPage.id,
        versionNumber: nextVersion,
        title: updatedPage.title,
        summary: updatedPage.summary,
        content: updatedPage.content,
        status: updatedPage.status,
        changeSummary: input.changeSummary,
        createdById: actor.id
      }
    });

    await tx.activityEvent.create({
      data: {
        actorId: actor.id,
        spaceId: space.id,
        pageId: updatedPage.id,
        type: page ? "page.updated" : "page.created",
        description: page
          ? `${actor.name} updated ${updatedPage.title}.`
          : `${actor.name} created ${updatedPage.title}.`
      }
    });

    return updatedPage;
  });

  await syncTags(space.id, savedPage.id, input.tagNames);

  return {
    id: savedPage.id,
    slug: savedPage.slug,
    spaceSlug: space.slug
  };
}

export async function requestReview(actorId: string, pageId: string, note: string) {
  const [actor, page] = await Promise.all([queries.findActorById(actorId), queries.findPageById(pageId)]);

  if (!actor || !page) {
    throw new AppNotFoundError("Unable to request review for this page.");
  }

  const context = getAccessContext(actor, page.space.members);
  const pageContext = {
    ...context,
    pageStatus: page.status,
    authorId: page.createdById
  };

  if (!canRequestReview(pageContext)) {
    throw new ForbiddenError();
  }

  await prisma.$transaction(async (tx) => {
    await tx.page.update({
      where: {
        id: page.id
      },
      data: {
        status: PageStatus.IN_REVIEW,
        updatedById: actor.id
      }
    });

    await tx.reviewRequest.create({
      data: {
        pageId: page.id,
        status: ReviewStatus.PENDING,
        note,
        requestedById: actor.id
      }
    });

    await tx.activityEvent.create({
      data: {
        actorId: actor.id,
        pageId: page.id,
        spaceId: page.spaceId,
        type: "page.review_requested",
        description: `${actor.name} requested review for ${page.title}.`
      }
    });
  });
}

export async function publishPage(actorId: string, pageId: string, changeSummary: string) {
  const [actor, page] = await Promise.all([queries.findActorById(actorId), queries.findPageById(pageId)]);

  if (!actor || !page) {
    throw new AppNotFoundError("Unable to publish this page.");
  }

  const context = getAccessContext(actor, page.space.members);
  const pageContext = {
    ...context,
    pageStatus: page.status,
    authorId: page.createdById
  };

  if (!canPublishPage(pageContext)) {
    throw new ForbiddenError();
  }

  await prisma.$transaction(async (tx) => {
    const publishedAt = new Date();
    const nextVersion = (page.revisions[0]?.versionNumber ?? 0) + 1;

    await tx.page.update({
      where: {
        id: page.id
      },
      data: {
        status: PageStatus.PUBLISHED,
        lastPublishedAt: publishedAt,
        lastReviewedAt: publishedAt,
        updatedById: actor.id
      }
    });

    await tx.pageRevision.create({
      data: {
        pageId: page.id,
        versionNumber: nextVersion,
        title: page.title,
        summary: page.summary,
        content: page.content,
        status: PageStatus.PUBLISHED,
        changeSummary,
        createdById: actor.id
      }
    });

    await tx.reviewRequest.updateMany({
      where: {
        pageId: page.id,
        status: ReviewStatus.PENDING
      },
      data: {
        status: ReviewStatus.APPROVED,
        resolvedAt: publishedAt,
        resolvedById: actor.id
      }
    });

    await tx.activityEvent.create({
      data: {
        actorId: actor.id,
        pageId: page.id,
        spaceId: page.spaceId,
        type: "page.published",
        description: `${actor.name} published ${page.title}.`
      }
    });
  });
}

export async function addComment(actorId: string, pageId: string, body: string) {
  const [actor, page] = await Promise.all([queries.findActorById(actorId), queries.findPageById(pageId)]);

  if (!actor || !page) {
    throw new AppNotFoundError("Unable to comment on this page.");
  }

  const membership = actor.memberships.find((member) => member.spaceId === page.spaceId) ?? null;

  if (
    !canCommentOnPage({
      actorId,
      spaceRole: membership?.role ?? null,
      workspaceRole: actor.workspaceRole,
      pageStatus: page.status,
      authorId: page.createdById
    })
  ) {
    throw new ForbiddenError();
  }

  await prisma.$transaction(async (tx) => {
    await tx.comment.create({
      data: {
        pageId,
        authorId: actor.id,
        body
      }
    });

    await tx.activityEvent.create({
      data: {
        actorId: actor.id,
        pageId: page.id,
        spaceId: page.spaceId,
        type: "page.comment_added",
        description: `${actor.name} commented on ${page.title}.`
      }
    });
  });
}
