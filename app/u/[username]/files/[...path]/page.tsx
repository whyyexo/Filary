import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PublicFilesBrowser } from "@/components/public/public-files-browser";
import { UserHostShell } from "@/components/public/user-host-shell";
import {
  createPublicDownloadUrl,
  listPublicFiles,
  resolvePublicFilePath,
  resolveUserHost,
} from "@/lib/files/public-host";
import { publicFilePath } from "@/lib/files/slug";

type Props = {
  params: Promise<{ username: string; path: string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username, path } = await params;
  const node = await resolvePublicFilePath(username, path);
  return {
    title: node ? `${node.name} · ${username}` : `File · ${username}`,
  };
}

export default async function PublicFilePathPage({ params }: Props) {
  const { username, path } = await params;
  const host = await resolveUserHost(username);
  if (!host) notFound();

  const node = await resolvePublicFilePath(host.username, path);

  // Live file
  if (node?.kind === "file") {
    const downloadUrl = await createPublicDownloadUrl(node);
    return (
      <UserHostShell host={host} active="files">
        <div className="rounded-[14px] bg-white p-6">
          <p className="text-[12px] text-black/40">
            <Link href={publicFilePath(host.username, [])} className="hover:underline">
              Files
            </Link>
            {path.slice(0, -1).map((slug, i) => (
              <span key={slug}>
                {" / "}
                <Link
                  href={publicFilePath(host.username, path.slice(0, i + 1))}
                  className="hover:underline"
                >
                  {slug}
                </Link>
              </span>
            ))}
          </p>
          <h1 className="mt-2 font-kraftig text-[22px] tracking-[-0.03em]">
            {node.name}
          </h1>
          <p className="mt-1 text-[13px] text-black/45">
            {node.mimeType || "File"}
            {node.sizeBytes != null ? ` · ${formatBytes(node.sizeBytes)}` : ""}
          </p>
          {downloadUrl ? (
            <a
              href={downloadUrl}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#0A0A0A] px-5 font-kraftig text-[14px] text-white"
              download={node.name}
            >
              Download
            </a>
          ) : (
            <p className="mt-6 text-[13px] text-black/40">
              Download unavailable (storage not configured).
            </p>
          )}
        </div>
      </UserHostShell>
    );
  }

  const children = node
    ? await listPublicFiles(host.username, node.id)
    : [];

  // Folder (live) or demo fallback via client browser
  return (
    <UserHostShell host={host} active="files">
      <PublicFilesBrowser
        username={host.username}
        path={path}
        serverItems={children}
      />
    </UserHostShell>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
