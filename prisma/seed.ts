import { PrismaClient, PageStatus, ReviewStatus, SpaceRole, WorkspaceRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.activityEvent.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.reviewRequest.deleteMany();
  await prisma.pageRevision.deleteMany();
  await prisma.pageTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.page.deleteMany();
  await prisma.spaceMember.deleteMany();
  await prisma.space.deleteMany();
  await prisma.user.deleteMany();

  const [ava, marco, priya, riley] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Ava Stone",
        email: "ava@northstar.dev",
        title: "Head of Platform",
        workspaceRole: WorkspaceRole.ADMIN,
        avatarColor: "#0f766e"
      }
    }),
    prisma.user.create({
      data: {
        name: "Marco Reed",
        email: "marco@northstar.dev",
        title: "Knowledge Operations Lead",
        workspaceRole: WorkspaceRole.MEMBER,
        avatarColor: "#b45309"
      }
    }),
    prisma.user.create({
      data: {
        name: "Priya Nair",
        email: "priya@northstar.dev",
        title: "Engineering Manager",
        workspaceRole: WorkspaceRole.MEMBER,
        avatarColor: "#1d4ed8"
      }
    }),
    prisma.user.create({
      data: {
        name: "Riley Chen",
        email: "riley@northstar.dev",
        title: "New Hire",
        workspaceRole: WorkspaceRole.MEMBER,
        avatarColor: "#7c3aed"
      }
    })
  ]);

  const spaces = await Promise.all([
    prisma.space.create({
      data: {
        name: "Engineering",
        slug: "engineering",
        description: "Architecture notes, runbooks, and delivery practices for the engineering organization.",
        color: "#1d4ed8"
      }
    }),
    prisma.space.create({
      data: {
        name: "Operations",
        slug: "operations",
        description: "Incident playbooks, vendor procedures, and internal operations knowledge.",
        color: "#b45309"
      }
    }),
    prisma.space.create({
      data: {
        name: "People",
        slug: "people",
        description: "Hiring, onboarding, leveling, and team process documentation.",
        color: "#0f766e"
      }
    })
  ]);

  await prisma.spaceMember.createMany({
    data: [
      { spaceId: spaces[0].id, userId: ava.id, role: SpaceRole.SPACE_ADMIN },
      { spaceId: spaces[0].id, userId: marco.id, role: SpaceRole.CONTRIBUTOR },
      { spaceId: spaces[0].id, userId: priya.id, role: SpaceRole.CONTRIBUTOR },
      { spaceId: spaces[0].id, userId: riley.id, role: SpaceRole.VIEWER },
      { spaceId: spaces[1].id, userId: ava.id, role: SpaceRole.SPACE_ADMIN },
      { spaceId: spaces[1].id, userId: marco.id, role: SpaceRole.SPACE_ADMIN },
      { spaceId: spaces[1].id, userId: priya.id, role: SpaceRole.VIEWER },
      { spaceId: spaces[2].id, userId: ava.id, role: SpaceRole.SPACE_ADMIN },
      { spaceId: spaces[2].id, userId: priya.id, role: SpaceRole.SPACE_ADMIN },
      { spaceId: spaces[2].id, userId: riley.id, role: SpaceRole.CONTRIBUTOR }
    ]
  });

  const engineeringTags = await Promise.all([
    prisma.tag.create({
      data: {
        name: "Architecture",
        color: "#dbeafe",
        spaceId: spaces[0].id
      }
    }),
    prisma.tag.create({
      data: {
        name: "Runbook",
        color: "#fef3c7",
        spaceId: spaces[0].id
      }
    }),
    prisma.tag.create({
      data: {
        name: "Onboarding",
        color: "#dcfce7",
        spaceId: spaces[2].id
      }
    })
  ]);

  const incidentPage = await prisma.page.create({
    data: {
      spaceId: spaces[1].id,
      title: "Incident Communication Protocol",
      slug: "incident-communication-protocol",
      summary: "How the team communicates during incidents, including severity declarations and stakeholder updates.",
      content: [
        "## Purpose",
        "",
        "Use this playbook when an incident changes normal customer behavior or requires cross-team coordination.",
        "",
        "## First 15 Minutes",
        "",
        "- Assign an incident commander.",
        "- Create the incident room.",
        "- Post the first stakeholder update within 15 minutes.",
        "",
        "## Update Rhythm",
        "",
        "- Sev 1: every 15 minutes",
        "- Sev 2: every 30 minutes",
        "- After resolution: complete the handoff to postmortem owners"
      ].join("\n"),
      status: PageStatus.PUBLISHED,
      isFeatured: true,
      createdById: marco.id,
      updatedById: marco.id,
      lastPublishedAt: new Date(),
      lastReviewedAt: new Date()
    }
  });

  const onboardingPage = await prisma.page.create({
    data: {
      spaceId: spaces[2].id,
      title: "Engineering Onboarding Map",
      slug: "engineering-onboarding-map",
      summary: "Week-by-week onboarding plan for new engineers.",
      content: [
        "## Week 1",
        "",
        "- Set up local development",
        "- Read the architecture docs",
        "- Shadow support rotation handoff",
        "",
        "## Week 2",
        "",
        "- Ship one low-risk change",
        "- Review one PR with a mentor",
        "- Walk through the deployment pipeline"
      ].join("\n"),
      status: PageStatus.DRAFT,
      isFeatured: false,
      createdById: priya.id,
      updatedById: riley.id
    }
  });

  const architecturePage = await prisma.page.create({
    data: {
      spaceId: spaces[0].id,
      title: "Service Boundary Guidelines",
      slug: "service-boundary-guidelines",
      summary: "Rules for where business logic, validation, and orchestration should live.",
      content: [
        "## Core Rule",
        "",
        "Route files should assemble data and call services. They should not become the domain model.",
        "",
        "## Why",
        "",
        "This keeps validation, permissions, and workflow rules testable.",
        "",
        "## Review Questions",
        "",
        "- Did the route handler stay thin?",
        "- Can the service logic be tested without rendering a page?",
        "- Is permission logic centralized?"
      ].join("\n"),
      status: PageStatus.IN_REVIEW,
      isFeatured: true,
      createdById: ava.id,
      updatedById: priya.id
    }
  });

  await prisma.pageRevision.createMany({
    data: [
      {
        pageId: incidentPage.id,
        versionNumber: 1,
        title: incidentPage.title,
        summary: incidentPage.summary,
        content: incidentPage.content,
        status: incidentPage.status,
        changeSummary: "Initial published protocol",
        createdById: marco.id
      },
      {
        pageId: onboardingPage.id,
        versionNumber: 1,
        title: onboardingPage.title,
        summary: onboardingPage.summary,
        content: onboardingPage.content,
        status: onboardingPage.status,
        changeSummary: "Initial onboarding draft",
        createdById: priya.id
      },
      {
        pageId: architecturePage.id,
        versionNumber: 1,
        title: architecturePage.title,
        summary: architecturePage.summary,
        content: architecturePage.content,
        status: architecturePage.status,
        changeSummary: "Requested review for service boundary policy",
        createdById: ava.id
      }
    ]
  });

  await prisma.reviewRequest.create({
    data: {
      pageId: architecturePage.id,
      status: ReviewStatus.PENDING,
      note: "Please verify the guidance matches our current backend conventions.",
      requestedById: priya.id
    }
  });

  await prisma.pageTag.createMany({
    data: [
      { pageId: architecturePage.id, tagId: engineeringTags[0].id },
      { pageId: incidentPage.id, tagId: engineeringTags[1].id },
      { pageId: onboardingPage.id, tagId: engineeringTags[2].id }
    ]
  });

  await prisma.comment.createMany({
    data: [
      {
        pageId: architecturePage.id,
        authorId: ava.id,
        body: "Good direction. We should call out background jobs as another orchestration boundary in the final publish version."
      },
      {
        pageId: onboardingPage.id,
        authorId: priya.id,
        body: "Need to add the access review checklist before this is ready to publish."
      }
    ]
  });

  await prisma.activityEvent.createMany({
    data: [
      {
        actorId: priya.id,
        spaceId: spaces[0].id,
        pageId: architecturePage.id,
        type: "page.review_requested",
        description: "Priya requested review for Service Boundary Guidelines."
      },
      {
        actorId: marco.id,
        spaceId: spaces[1].id,
        pageId: incidentPage.id,
        type: "page.published",
        description: "Marco published Incident Communication Protocol."
      },
      {
        actorId: riley.id,
        spaceId: spaces[2].id,
        pageId: onboardingPage.id,
        type: "page.updated",
        description: "Riley updated the Engineering Onboarding Map draft."
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
