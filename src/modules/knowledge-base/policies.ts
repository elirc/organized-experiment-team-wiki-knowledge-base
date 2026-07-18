import { PageStatus, SpaceRole, WorkspaceRole } from "@prisma/client";

export type AccessContext = {
  actorId: string;
  authorId?: string;
  pageStatus?: PageStatus;
  spaceRole: SpaceRole | null;
  workspaceRole: WorkspaceRole;
};

export function canReadSpace(context: AccessContext) {
  return context.workspaceRole === WorkspaceRole.ADMIN || context.spaceRole !== null;
}

export function canCreatePage(context: AccessContext) {
  return (
    context.workspaceRole === WorkspaceRole.ADMIN ||
    context.spaceRole === SpaceRole.SPACE_ADMIN ||
    context.spaceRole === SpaceRole.CONTRIBUTOR
  );
}

export function canEditPage(context: AccessContext) {
  return canCreatePage(context) && context.pageStatus !== PageStatus.ARCHIVED;
}

export function canRequestReview(context: AccessContext) {
  return canEditPage(context) && context.pageStatus === PageStatus.DRAFT;
}

export function canPublishPage(context: AccessContext) {
  return (
    context.workspaceRole === WorkspaceRole.ADMIN ||
    (context.spaceRole === SpaceRole.SPACE_ADMIN &&
      context.pageStatus !== PageStatus.ARCHIVED)
  );
}

export function canReadPage(context: AccessContext) {
  if (!canReadSpace(context)) {
    return false;
  }

  if (
    context.workspaceRole === WorkspaceRole.ADMIN ||
    context.spaceRole === SpaceRole.SPACE_ADMIN ||
    context.spaceRole === SpaceRole.CONTRIBUTOR
  ) {
    return true;
  }

  return context.pageStatus === PageStatus.PUBLISHED;
}

export function canCommentOnPage(context: AccessContext) {
  return canReadPage(context) && context.pageStatus !== PageStatus.ARCHIVED;
}

export function canAccessAdmin(context: AccessContext) {
  return context.workspaceRole === WorkspaceRole.ADMIN;
}
