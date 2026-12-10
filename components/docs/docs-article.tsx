import Link from "next/link";

import type { DocsBlock } from "@/lib/docs/content";

export function DocsArticle({ blocks }: { blocks: DocsBlock[] }) {
  return (
    <div className="space-y-6 text-[15px] leading-7 text-[#3F3F46]">
      {blocks.map((block, index) => {
        if (block.type === "p") {
          return <p key={index}>{renderInline(block.text)}</p>;
        }
        if (block.type === "h2") {
          return (
            <h2
              key={index}
              className="pt-4 font-kraftig text-[20px] tracking-[-0.02em] text-[#0A0A0A]"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5 marker:text-[#A1A1AA]">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={index} className="list-decimal space-y-3 pl-5 marker:font-kraftig marker:text-[#71717A]">
              {block.items.map((item) => (
                <li key={item} className="pl-1">
                  {item}
                </li>
              ))}
            </ol>
          );
        }
        if (block.type === "callout") {
          return (
            <div
              key={index}
              className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5"
            >
              <p className="font-kraftig text-[13px] text-[#0A0A0A]">{block.title}</p>
              <p className="mt-1 text-[14px] leading-6 text-[#52525B]">{block.text}</p>
            </div>
          );
        }
        return (
          <div key={index} className="overflow-x-auto rounded-xl border border-[#E4E4E7]">
            <table className="w-full min-w-[480px] border-collapse text-left text-[13px]">
              <thead className="bg-[#FAFAFA]">
                <tr>
                  {block.headers.map((header) => (
                    <th
                      key={header}
                      className="border-b border-[#E4E4E7] px-3.5 py-2.5 font-kraftig text-[#0A0A0A]"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-[#E4E4E7] last:border-b-0">
                    {row.map((cell, cellIndex) => (
                      <td key={`${rowIndex}-${cellIndex}`} className="px-3.5 py-2.5 text-[#3F3F46]">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

function renderInline(text: string) {
  if (text.includes("Pricing") || text.includes("Tarifs") || text.includes("Fees") || text.includes("Frais")) {
    const parts = text.split(/(Pricing|Tarifs|Fees|Frais)/g);
    return parts.map((part, i) => {
      if (part === "Pricing" || part === "Tarifs") {
        return (
          <Link key={i} href="/pricing" className="link-accent font-kraftig">
            {part}
          </Link>
        );
      }
      if (part === "Fees" || part === "Frais") {
        return (
          <Link key={i} href="/docs/fees" className="link-accent font-kraftig">
            {part}
          </Link>
        );
      }
      return <span key={i}>{part}</span>;
    });
  }
  return text;
}
