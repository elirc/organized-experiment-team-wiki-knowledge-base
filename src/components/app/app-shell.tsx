import Link from "next/link";

import { ActorSwitcher } from "@/components/app/actor-switcher";
import { Badge } from "@/components/ui/badge";

type AppShellProps = {
  children: React.ReactNode;
  currentActor: {
    id: string;
    name: string;
    title: string;
    workspaceRole: string;
    avatarColor: string;
  };
  actors: Array<{
    id: string;
    name: string;
    title: string;
  }>;
  navigation: Array<{
    id: string;
    name: string;
    slug: string;
    color: string;
    pageCount: number;
    draftCount: number;
  }>;
};

export function AppShell({ children, currentActor, actors, navigation }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark">N</span>
          <div>
            <strong>Northstar Atlas</strong>
            <span>Team knowledge base</span>
          </div>
        </Link>

        <div className="profile-card">
          <div className="profile-chip">
            <span className="avatar" style={{ backgroundColor: currentActor.avatarColor }}>
              {currentActor.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </span>
            <div>
              <strong>{currentActor.name}</strong>
              <span>{currentActor.title}</span>
            </div>
          </div>
          <Badge tone={currentActor.workspaceRole === "ADMIN" ? "info" : "neutral"}>
            {currentActor.workspaceRole}
          </Badge>
        </div>

        <ActorSwitcher actors={actors} currentActorId={currentActor.id} />

        <nav className="nav-stack">
          <Link href="/" className="nav-link">
            Dashboard
          </Link>
          <Link href="/review" className="nav-link">
            Review queue
          </Link>
          <Link href="/search" className="nav-link">
            Search
          </Link>
          <Link href="/admin" className="nav-link">
            Admin
          </Link>
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-heading">
            <span>Spaces</span>
          </div>
          <div className="space-nav-list">
            {navigation.map((space) => (
              <Link key={space.id} href={`/spaces/${space.slug}`} className="space-nav-link">
                <span className="space-dot" style={{ backgroundColor: space.color }} />
                <div>
                  <strong>{space.name}</strong>
                  <span>
                    {space.pageCount} pages · {space.draftCount} active drafts
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <span className="eyebrow">Internal operating system</span>
            <h1>Shared knowledge with clear workflow boundaries</h1>
          </div>
          <div className="topbar-actions">
            <Link href="/spaces/engineering/new" className="button">
              New page
            </Link>
            <Link href="/search" className="button button-secondary">
              Search library
            </Link>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
