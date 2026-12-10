"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function LegalMarkdown({ source }: { source: string }) {
  return (
    <div className="legal-prose max-w-[70ch]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => {
            const text = String(children);
            const id = slugify(text);
            return (
              <h1 id={id} className="sr-only">
                {children}
              </h1>
            );
          },
          h2: ({ children }) => {
            const text = String(children);
            const id = slugify(text);
            return (
              <h2 id={id}>
                <a href={`#${id}`} className="legal-heading-anchor">
                  {children}
                </a>
              </h2>
            );
          },
          h3: ({ children }) => {
            const text = String(children);
            const id = slugify(text);
            return (
              <h3 id={id} className="pt-4 font-kraftig text-[16px] tracking-[-0.02em]">
                <a href={`#${id}`} className="legal-heading-anchor">
                  {children}
                </a>
              </h3>
            );
          },
          a: ({ href, children }) => {
            const url = href || "";
            const external = /^https?:\/\//i.test(url);
            if (external) {
              return (
                <a href={url} target="_blank" rel="noreferrer" className="legal-ink underline underline-offset-[3px]">
                  {children}
                </a>
              );
            }
            return (
              <Link href={url || "/legal"} className="legal-ink underline underline-offset-[3px]">
                {children}
              </Link>
            );
          },
          table: ({ children }) => (
            <div className="legal-table-wrap my-6 overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-[#c8c3b6] px-3 py-2 font-kraftig">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-[#e6e2d8] px-3 py-2 align-top">{children}</td>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#c8c3b6] pl-4 text-[#5c5954]">
              {children}
            </blockquote>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-2 pl-5 marker:text-[#A39E94]">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 pl-5 marker:text-[#A39E94]">{children}</ol>
          ),
          p: ({ children }) => <p className="my-4">{children}</p>,
          strong: ({ children }) => (
            <strong className="font-kraftig text-[#141414]">{children}</strong>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
