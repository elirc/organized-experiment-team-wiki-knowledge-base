import { PageStatus, SpaceRole, WorkspaceRole } from "@prisma/client";
import { describe, expect, it } from "vitest";

import {
  canAccessAdmin,
  canCommentOnPage,
  canCreatePage,
  canEditPage,
  canPublishPage,
  canReadPage,
  canReadSpace,
  canRequestReview
} from "@/modules/knowledge-base/policies";

const contributorContext = {
  actorId: "user-1",
  spaceRole: SpaceRole.CONTRIBUTOR,
  workspaceRole: WorkspaceRole.MEMBER,
  pageStatus: PageStatus.DRAFT,
  authorId: "user-1"
};

describe("knowledge-base policies", () => {
  it("allows contributors to create and edit drafts", () => {
    expect(canReadSpace(contributorContext)).toBe(true);
    expect(canCreatePage(contributorContext)).toBe(true);
    expect(canEditPage(contributorContext)).toBe(true);
    expect(canRequestReview(contributorContext)).toBe(true);
  });

  it("prevents viewers from reading drafts", () => {
    const viewerDraftContext = {
      actorId: "user-2",
      spaceRole: SpaceRole.VIEWER,
      workspaceRole: WorkspaceRole.MEMBER,
      pageStatus: PageStatus.DRAFT,
      authorId: "user-1"
    };

    expect(canReadPage(viewerDraftContext)).toBe(false);
    expect(canCommentOnPage(viewerDraftContext)).toBe(false);
  });

  it("allows viewers to read and comment on published pages", () => {
    const viewerPublishedContext = {
      actorId: "user-2",
      spaceRole: SpaceRole.VIEWER,
      workspaceRole: WorkspaceRole.MEMBER,
      pageStatus: PageStatus.PUBLISHED,
      authorId: "user-1"
    };

    expect(canReadPage(viewerPublishedContext)).toBe(true);
    expect(canCommentOnPage(viewerPublishedContext)).toBe(true);
    expect(canPublishPage(viewerPublishedContext)).toBe(false);
  });

  it("restricts publishing to space admins and workspace admins", () => {
    const spaceAdminContext = {
      actorId: "user-3",
      spaceRole: SpaceRole.SPACE_ADMIN,
      workspaceRole: WorkspaceRole.MEMBER,
      pageStatus: PageStatus.IN_REVIEW,
      authorId: "user-1"
    };

    const workspaceAdminContext = {
      actorId: "user-4",
      spaceRole: null,
      workspaceRole: WorkspaceRole.ADMIN,
      pageStatus: PageStatus.IN_REVIEW,
      authorId: "user-1"
    };

    expect(canPublishPage(spaceAdminContext)).toBe(true);
    expect(canPublishPage(workspaceAdminContext)).toBe(true);
    expect(canAccessAdmin(workspaceAdminContext)).toBe(true);
    expect(canAccessAdmin(spaceAdminContext)).toBe(false);
  });

  it("blocks archived pages from edit flows", () => {
    const archivedContext = {
      ...contributorContext,
      pageStatus: PageStatus.ARCHIVED
    };

    expect(canEditPage(archivedContext)).toBe(false);
    expect(canRequestReview(archivedContext)).toBe(false);
    expect(canCommentOnPage(archivedContext)).toBe(false);
  });
});
