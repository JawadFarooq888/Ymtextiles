import { PlusIcon } from "lucide-react";
import { SimpleText } from "@/lib/simple-text";

export interface Faq {
  question: string;
  answer: string;
}

/** The FAQ page is written as "## Question" followed by the answer, in Admin → Pages. */
export function parseFaqs(body: string): Faq[] {
  return body
    .replace(/\r\n/g, "\n")
    .split(/^#{2,3}[ \t]+/m)
    .slice(1)
    .map((block) => {
      const [question = "", ...rest] = block.split("\n");
      return { question: question.trim(), answer: rest.join("\n").trim() };
    })
    .filter((f) => f.question && f.answer);
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y rounded-xl bg-white shadow-sm">
      {faqs.map((f, i) => (
        <details key={f.question} className="group px-5" open={i === 0}>
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 font-bold text-brand-ink">
            {f.question}
            <PlusIcon
              className="size-4 shrink-0 text-primary transition group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <div className="prose-ym pb-5 text-[0.95rem]">
            <SimpleText text={f.answer} />
          </div>
        </details>
      ))}
    </div>
  );
}
