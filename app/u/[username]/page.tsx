import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { UserHostShell } from "@/components/public/user-host-shell";
import { resolveUserHost } from "@/lib/files/public-host";

type Props = {
  params: Promise<{ username: string }>;
};

type ContactBits = {
  phone: string | null;
  email: string | null;
  instagram: string | null;
  x: string | null;
  discord: string | null;
};

const DEMO_CONTACT: Record<string, ContactBits & { avatarSrc?: string }> = {
  fx: {
    phone: "+1 (514) 555-0142",
    email: "security@getfilary.com",
    instagram: "filary",
    x: "getfilary",
    discord: "discord.gg/filary",
    avatarSrc: "/u/demo-avatar.png",
  },
};

function discordHref(value: string) {
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("discord.gg/") || value.startsWith("discord.com/")) {
    return `https://${value}`;
  }
  return `https://discord.gg/${value.replace(/^\/+/, "")}`;
}

function vcardHref(opts: {
  fullName: string;
  business: string | null;
  phone: string | null;
  email: string | null;
  instagram: string | null;
  x: string | null;
  discord: string | null;
}) {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${opts.fullName}`,
    `N:${opts.fullName};;;`,
    opts.business ? `ORG:${opts.business}` : "",
    opts.phone ? `TEL;TYPE=CELL:${opts.phone}` : "",
    opts.email ? `EMAIL;TYPE=INTERNET:${opts.email}` : "",
    opts.instagram ? `URL:https://instagram.com/${opts.instagram}` : "",
    opts.x ? `URL:https://x.com/${opts.x}` : "",
    opts.discord ? `URL:${discordHref(opts.discord)}` : "",
    "END:VCARD",
  ].filter(Boolean);
  return `data:text/vcard;charset=utf-8,${encodeURIComponent(lines.join("\n"))}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const host = await resolveUserHost(username);
  if (!host) return { title: username };
  return {
    title: `${host.fullName} · Filary`,
    description: host.businessName
      ? `${host.fullName} · ${host.businessName} on Filary`
      : `${host.fullName} on Filary`,
  };
}

export default async function PublicUserPage({ params }: Props) {
  const { username } = await params;
  const host = await resolveUserHost(username);
  if (!host) notFound();

  const demo = DEMO_CONTACT[host.username];
  const contact: ContactBits = {
    phone: demo?.phone ?? null,
    email: demo?.email ?? null,
    instagram: demo?.instagram ?? null,
    x: demo?.x ?? null,
    discord: demo?.discord ?? null,
  };
  const avatarSrc = host.avatarUrl || demo?.avatarSrc;
  const initials = host.displayName.slice(0, 2).toUpperCase();

  const socials = [
    contact.instagram
      ? {
          label: "Instagram",
          href: `https://instagram.com/${contact.instagram}`,
          icon: "ig" as const,
        }
      : null,
    contact.x
      ? { label: "X", href: `https://x.com/${contact.x}`, icon: "x" as const }
      : null,
    contact.discord
      ? {
          label: "Discord",
          href: discordHref(contact.discord),
          icon: "discord" as const,
        }
      : null,
  ].filter(Boolean) as {
    label: string;
    href: string;
    icon: "ig" | "x" | "discord";
  }[];

  return (
    <UserHostShell host={host} active="about">
      <div className="flex flex-col items-center text-center">
        {avatarSrc ? (
          <Image
            src={avatarSrc}
            alt={host.fullName}
            width={84}
            height={84}
            className="h-[84px] w-[84px] rounded-full object-cover"
            priority
            unoptimized={avatarSrc.startsWith("/")}
          />
        ) : (
          <div className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#0A0A0A] font-kraftig text-[22px] text-white">
            {initials}
          </div>
        )}
        <h1 className="mt-4 font-kraftig text-[26px] tracking-[-0.03em]">
          {host.fullName}
        </h1>
        {host.businessName ? (
          <p className="mt-1 text-[15px] text-black/45">{host.businessName}</p>
        ) : null}

        <a
          href={vcardHref({
            fullName: host.fullName,
            business: host.businessName,
            ...contact,
          })}
          download={`${host.username}.vcf`}
          className="mt-8 flex h-[48px] w-full max-w-sm items-center justify-center rounded-full bg-[#0A0A0A] font-kraftig text-[15px] text-white"
        >
          Add to contact
        </a>

        {socials.length > 0 ? (
          <div className="mt-5 flex items-center gap-1.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="flex h-10 w-10 items-center justify-center"
                aria-label={s.label}
              >
                {s.icon === "ig" ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="#0A0A0A" strokeWidth="1.6" />
                    <circle cx="12" cy="12" r="4" stroke="#0A0A0A" strokeWidth="1.6" />
                    <circle cx="17.2" cy="6.8" r="1" fill="#0A0A0A" />
                  </svg>
                ) : null}
                {s.icon === "x" ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M4 4h4.2l4.3 6.1L17.8 4H20l-6.2 7.4L20.5 20h-4.2l-4.6-6.5L6.2 20H4l6.5-7.7L4 4z"
                      fill="#0A0A0A"
                    />
                  </svg>
                ) : null}
                {s.icon === "discord" ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M19.3 5.2A16.4 16.4 0 0 0 15.1 4l-.3.6c1.5.4 2.3 1 3 1.7-1.3-.6-2.6-1-4-1.2a12 12 0 0 0-4.6 0c-1.4.2-2.7.6-4 1.2.7-.7 1.6-1.3 3-1.7L8 4A16.4 16.4 0 0 0 3.7 5.2C1.4 9.1.8 12.9 1.1 16.6A16.6 16.6 0 0 0 6.2 19l.7-1.1a10.8 10.8 0 0 1-1.9-1c.1 0 .3.1.4.1 2.7 1.3 5.7 1.3 8.4 0 .1 0 .3-.1.4-.1-.6.4-1.2.7-1.9 1l.7 1.1a16.6 16.6 0 0 0 5.1-2.4c.4-4 .1-7.7-1.8-11.4ZM9.1 14.4c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8Zm5.8 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8Z"
                      fill="#0A0A0A"
                    />
                  </svg>
                ) : null}
              </a>
            ))}
          </div>
        ) : null}

        <div className="mt-10 flex w-full max-w-sm flex-col gap-2">
          <Link
            href={`/u/${host.username}/files`}
            className="flex h-11 items-center justify-center rounded-full bg-[#F2F2F2] text-[14px] font-kraftig"
          >
            Files
          </Link>
          <Link
            href={`/u/${host.username}/storefront`}
            className="flex h-11 items-center justify-center rounded-full bg-[#F2F2F2] text-[14px] font-kraftig"
          >
            Storefront
          </Link>
        </div>
      </div>
    </UserHostShell>
  );
}
