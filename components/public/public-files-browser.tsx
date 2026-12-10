"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  listDemoFiles,
  listDemoPublic,
  resolveDemoPath,
} from "@/lib/files/demo-store";
import { publicFilePath } from "@/lib/files/slug";
import type { FileNode } from "@/lib/files/types";
import { readDemoUsername } from "@/lib/files/username";

export function PublicFilesBrowser({
  username,
  path = [],
  serverItems,
}: {
  username: string;
  path?: string[];
  serverItems: FileNode[];
}) {
  const [demoItems, setDemoItems] = useState<FileNode[] | null>(null);
  const [demoNode, setDemoNode] = useState<FileNode | null>(null);

  useEffect(() => {
    const localUser = readDemoUsername("fx");
    if (localUser !== username.toLowerCase()) {
      setDemoItems(null);
      setDemoNode(null);
      return;
    }

    if (path.length === 0) {
      setDemoNode(null);
      setDemoItems(listDemoPublic(null));
      return;
    }

    const node = resolveDemoPath(path);
    setDemoNode(node);
    if (!node) {
      setDemoItems([]);
      return;
    }
    if (node.kind === "folder") {
      setDemoItems(
        listDemoFiles(node.id).filter(
          (n) => n.visibility === "public" || n.visibility === "unlisted"
        )
      );
    } else {
      setDemoItems(null);
    }
  }, [username, path]);

  const items = useMemo(() => {
    if (demoItems && demoItems.length) return demoItems;
    if (demoItems && !serverItems.length) return demoItems;
    return serverItems;
  }, [demoItems, serverItems]);

  if (demoNode?.kind === "file") {
    return (
      <div className="rounded-[14px] bg-white p-6">
        <h1 className="font-kraftig text-[22px] tracking-[-0.03em]">
          {demoNode.name}
        </h1>
        <p className="mt-1 text-[13px] text-black/45">
          Demo file — open Filary panel → Files to download.
        </p>
      </div>
    );
  }

  const title =
    path.length === 0 ? "Files" : demoNode?.name || path[path.length - 1];

  return (
    <div>
      <h1 className="font-kraftig text-[22px] tracking-[-0.03em]">{title}</h1>
      <p className="mt-1 text-[13px] text-black/45">
        Public files hosted on /u/{username}/files
      </p>

      {items.length === 0 ? (
        <p className="mt-10 text-[14px] text-black/40">
          Nothing published yet. In the panel, set a file to Public.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-black/5 rounded-[14px] bg-white">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={publicFilePath(username, [...path, item.slug])}
                className="flex items-center justify-between gap-3 px-4 py-3.5 text-[14px] hover:bg-[#F7F7F5]"
              >
                <span className="min-w-0 truncate font-kraftig">
                  {item.kind === "folder" ? "📁 " : ""}
                  {item.name}
                </span>
                <span className="shrink-0 text-[12px] text-black/35">
                  {item.kind === "folder" ? "Folder" : formatBytes(item.sizeBytes)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatBytes(bytes: number | null) {
  if (bytes == null) return "File";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
