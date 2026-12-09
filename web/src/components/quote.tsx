import Image from "next/image";

export type Quote = {
  id: string;
  kutipan: string;
  nama: string;
  peran: string;
  institusi: string;
  photo: string;
};

export function QuoteCard({ q, large = false }: { q: Quote; large?: boolean }) {
  return (
    <figure
      className={`flex h-full flex-col justify-between rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line ${large ? "md:p-9" : ""}`}
    >
      <blockquote
        className={`line-clamp-3 text-ink ${large ? "font-display text-2xl font-semibold leading-snug md:text-3xl" : "text-lg"}`}
      >
        {q.kutipan}
      </blockquote>
      <figcaption className="mt-7 flex items-center gap-3">
        <Image src={q.photo} alt="" width={44} height={44} className="size-11 rounded-full object-cover" />
        <span className="text-sm">
          <span className="block font-semibold">{q.nama}</span>
          <span className="block text-muted">
            {q.peran}, {q.institusi}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
