import Image from "next/image";
import { ArrowUpRight, Play, Quotes, Star } from "@phosphor-icons/react/dist/ssr";

type Review = {
  nama: string;
  peran: string;
  institusi: string;
  rating: number;
  thumbnail: string;
  youtube: string;
  ringkasan: string;
  sorotan: string[];
};

function HighlightedSummary({ ringkasan, sorotan }: Review) {
  const parts = [];
  let cursor = 0;
  for (const phrase of sorotan) {
    const start = ringkasan.indexOf(phrase, cursor);
    if (start < 0) continue;
    parts.push(ringkasan.slice(cursor, start));
    parts.push(<strong key={start} className="font-semibold">{phrase}</strong>);
    cursor = start + phrase.length;
  }
  return <>{parts}{ringkasan.slice(cursor)}</>;
}

export function VideoTestimonial({ review }: { review: Review }) {
  return (
    <article className="grid h-full items-center gap-5 rounded-[var(--radius-card)] bg-[#EDF4EE] inset-ring inset-ring-[#DCE8DD] p-4 text-[#1F503C] shadow-[0_8px_28px_rgba(31,80,60,0.08)] transition-[translate,box-shadow] duration-[250ms] ease-out hover:shadow-[0_10px_32px_rgba(31,80,60,0.11)] motion-safe:hover:-translate-y-[2px] md:p-6 lg:grid-cols-[1.1fr_1fr] lg:gap-7">
      <a
        href={review.youtube}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Tonton di YouTube, wawancara dengan ${review.nama} (tab baru)`}
        className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
      >
        <span className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl">
          <Image
            src={review.thumbnail}
            alt={`Pratinjau wawancara TerraTutur dengan ${review.nama}`}
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-contain"
          />
          <span className="relative rounded-full bg-[#1F503C]/70 p-3 text-white shadow-sm ring-1 ring-white/60 transition duration-300 group-hover:bg-[#1F503C]/75 motion-safe:group-hover:scale-105 md:p-4">
            <Play size={26} weight="fill" aria-hidden="true" />
          </span>
        </span>
        <span className="mt-3 flex items-center gap-1.5 text-sm font-semibold underline-offset-4 group-hover:underline">
          Tonton di YouTube <ArrowUpRight weight="bold" aria-hidden="true" />
        </span>
      </a>
      <div className="px-1 py-2">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              size={21}
              className="text-[#C88B31]"
              weight={i < review.rating ? "fill" : "regular"}
              aria-hidden="true"
            />
          ))}
          <span className="ml-2 text-lg font-semibold">{review.rating}/5</span>
          <Quotes className="ml-auto text-[#1F503C]" size={32} weight="fill" aria-hidden="true" />
        </div>
        <blockquote className="mt-3 leading-relaxed text-[#34423A]">
          <HighlightedSummary {...review} />
        </blockquote>
        <footer className="mt-5 border-t border-[#DCE8DD] pt-4">
          <h2 className="text-xl font-semibold">{review.nama}</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#34423A]">
            {review.peran}
            <span className="block font-medium">{review.institusi}</span>
          </p>
        </footer>
      </div>
    </article>
  );
}
