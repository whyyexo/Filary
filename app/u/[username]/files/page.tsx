import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicFilesBrowser } from "@/components/public/public-files-browser";
import { UserHostShell } from "@/components/public/user-host-shell";
import { listPublicFiles, resolveUserHost } from "@/lib/files/public-host";

type Props = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const host = await resolveUserHost(username);
  return {
    title: host ? `Files · ${host.displayName}` : `Files · ${username}`,
  };
}

export default async function PublicUserFilesPage({ params }: Props) {
  const { username } = await params;
  const host = await resolveUserHost(username);
  if (!host) notFound();

  const items = await listPublicFiles(host.username, null);

  return (
    <UserHostShell host={host} active="files">
      <PublicFilesBrowser username={host.username} serverItems={items} />
    </UserHostShell>
  );
}
