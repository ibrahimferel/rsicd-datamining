import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight, CheckCircle, Clock } from "@phosphor-icons/react/dist/ssr";
import { fmtDate, getPost, getPosts } from "@/lib/blog";
import { ButtonLink, Container } from "@/components/ui";
import { mdxComponents } from "@/components/blog/mdx";
import { BackToTop, CopyLink, ReadingProgress, Toc } from "@/components/blog/post-tools";
import { Tag } from "@/components/blog/blog-index";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post
    ? { title: post.meta.title, description: post.meta.summary, openGraph: { title: post.meta.title, description: post.meta.summary, images: [post.meta.cover] } }
    : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { meta, content, headings, index, total, prev, next } = post;

  return (
    <>
      <ReadingProgress />
      <Container className="pt-32 pb-24">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-strong hover:underline">
          <ArrowLeft size={15} /> Kembali ke daftar tulisan
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <Tag tag={meta.tag} />
            <span>{fmtDate(meta.date)}</span>
            <span className="inline-flex items-center gap-1">
              <Clock size={14} /> {meta.minutes} menit baca
            </span>
            <span>
              Bagian {index + 1} dari {total}
            </span>
          </p>
          <h1 className="mt-4 text-4xl md:text-[3.25rem]">{meta.title}</h1>
          <p className="mt-4 text-lg text-muted">{meta.summary}</p>
        </header>

        <div className="relative mt-10 aspect-[16/9] w-full max-w-5xl overflow-hidden rounded-[var(--radius-card)] bg-surface-2 ring-1 ring-line">
          <Image src={meta.cover} alt={meta.coverLabel ?? `Grafik untuk ${meta.title}`} fill priority sizes="(min-width:1100px) 1024px, 100vw" className="object-contain" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0">
            {headings.length > 2 && (
              <details className="mb-10 rounded-[var(--radius-inner)] bg-surface-2 p-4 lg:hidden">
                <summary className="cursor-pointer text-sm font-medium">Daftar isi</summary>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="text-muted hover:text-ink">{h.text}</a>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {meta.points && meta.points.length > 0 && (
              <section aria-label="Poin utama" className="mb-12 max-w-[70ch] rounded-[var(--radius-card)] bg-accent-soft p-6 ring-1 ring-accent/15">
                <p className="text-xs font-semibold tracking-wide text-accent-strong uppercase">Poin utama</p>
                <ul className="mt-3 space-y-2.5">
                  {meta.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5 text-[0.98rem] leading-relaxed">
                      <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-accent" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <article className="prose-tt">
              <MDXRemote source={content} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
            </article>

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <p className="text-sm text-muted">Bagikan tulisan ini kepada rekan yang membutuhkan.</p>
              <CopyLink />
            </div>

            <nav aria-label="Tulisan lain" className="mt-8 grid gap-4 sm:grid-cols-2">
              {prev ? (
                <Link href={`/blog/${prev.slug}`} className="group rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-line transition hover:ring-accent/40">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-1" /> Sebelumnya
                  </span>
                  <p className="mt-2 font-medium">{prev.title}</p>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link href={`/blog/${next.slug}`} className="group rounded-[var(--radius-card)] bg-surface p-5 text-right ring-1 ring-line transition hover:ring-accent/40">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    Berikutnya <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </span>
                  <p className="mt-2 font-medium">{next.title}</p>
                </Link>
              )}
            </nav>

            <div className="mt-10 flex flex-col items-start gap-4 rounded-[var(--radius-card)] bg-[#0f3d22] p-7 text-white md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xl font-medium">Coba model TerraTutur</p>
                <p className="mt-1 text-sm text-white/70">Unggah citra udara untuk melihat prediksi jenis lahan dari model final.</p>
              </div>
              <ButtonLink href="/product" variant="glass">Buka halaman Produk</ButtonLink>
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <Toc headings={headings} />
            </div>
          </aside>
        </div>
      </Container>
      <BackToTop />
    </>
  );
}
