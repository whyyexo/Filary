import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { UserHostShell } from "@/components/public/user-host-shell";
import {
  listStorefrontLinks,
  listStorefrontServices,
  resolveUserHost,
} from "@/lib/files/public-host";

type Props = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const host = await resolveUserHost(username);
  return {
    title: host
      ? `${host.storefront?.tagline || "Storefront"} · ${host.displayName}`
      : `Storefront · ${username}`,
  };
}

export default async function PublicStorefrontPage({ params }: Props) {
  const { username } = await params;
  const host = await resolveUserHost(username);
  if (!host) notFound();

  const published =
    host.storefront?.status === "published" || host.username === "fx";
  const services = published
    ? await listStorefrontServices(host.workspaceId)
    : [];
  const links = published ? await listStorefrontLinks(host.workspaceId) : [];

  const demoServices =
    host.username === "fx" && services.length === 0
      ? [
          {
            id: "1",
            title: "Brand identity",
            description: "Logo, type, and a clear visual system.",
            price_cents: 250000,
            price_suffix: null as string | null,
            badge: "Popular",
          },
          {
            id: "2",
            title: "Landing page",
            description: "One focused page that converts.",
            price_cents: 180000,
            price_suffix: null,
            badge: null,
          },
        ]
      : [];

  const rows = services.length ? services : demoServices;

  return (
    <UserHostShell host={host} active="storefront">
      <div>
        <h1 className="font-kraftig text-[22px] tracking-[-0.03em]">
          {host.storefront?.tagline || host.businessName || "Storefront"}
        </h1>
        <p className="mt-1 max-w-xl text-[14px] leading-6 text-black/50">
          {host.storefront?.bio ||
            (published
              ? "Services and offers hosted on this Filary page."
              : "This storefront is still a draft.")}
        </p>
        {host.storefront?.location ? (
          <p className="mt-2 text-[12px] text-black/35">{host.storefront.location}</p>
        ) : null}

        {!published ? (
          <p className="mt-10 text-[14px] text-black/40">
            Storefront not published yet.
          </p>
        ) : (
          <>
            <ul className="mt-8 space-y-3">
              {rows.map((s) => (
                <li
                  key={s.id}
                  className="rounded-[14px] bg-white px-5 py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-kraftig text-[15px]">{s.title}</p>
                      <p className="mt-1 text-[13px] leading-5 text-black/50">
                        {s.description}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      {s.badge ? (
                        <p className="text-[11px] text-[#007AFF]">{s.badge}</p>
                      ) : null}
                      {s.price_cents != null ? (
                        <p className="font-kraftig text-[14px]">
                          {formatMoney(s.price_cents)}
                          {s.price_suffix ? ` ${s.price_suffix}` : ""}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {links.length > 0 ? (
              <ul className="mt-6 space-y-2">
                {links.map((l) => (
                  <li key={l.id}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-[14px] bg-white px-5 py-3.5 hover:bg-[#F2F2F2]"
                    >
                      <span>
                        <span className="block font-kraftig text-[14px]">
                          {l.label}
                        </span>
                        {l.subtitle ? (
                          <span className="text-[12px] text-black/40">
                            {l.subtitle}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-[12px] text-black/30">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}

        <p className="mt-10 text-[12px] text-black/30">
          <Link href={`/u/${host.username}`} className="hover:underline">
            ← Back to /u/{host.username}
          </Link>
        </p>
      </div>
    </UserHostShell>
  );
}

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
