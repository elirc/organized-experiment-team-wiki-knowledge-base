import "./globals.css";

import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { getCurrentActor, listActors } from "@/modules/auth/session";
import { getNavigationData } from "@/modules/knowledge-base/service";

export const metadata: Metadata = {
  title: "Northstar Atlas",
  description: "Internal knowledge base with drafts, review flows, and permission-aware page access."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const actor = await getCurrentActor();
  const [actors, navigation] = await Promise.all([listActors(), getNavigationData(actor.id)]);

  return (
    <html lang="en">
      <body>
        <AppShell currentActor={actor} actors={actors} navigation={navigation}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
