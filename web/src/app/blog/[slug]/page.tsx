import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { fmtDate, getPost, getPosts } from "@/lib/blog";
import { Container } from "@/components/ui";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? { title: post.meta.title, description: post.meta.summary } : {};
}

const components = {
  img: (p: { src?: string; alt?: string }) => (
    <figure className="my-8">
      <Image
        src={p.src ?? ""}
        alt={p.alt ?? ""}
        width={1400}
        height={900}
        sizes="(min-width:768px) 700px, 100vw"
        className="h-auto w-full rounded-[var(--radius-inner)] bg-surface ring-1 ring-line"
      />
      {p.alt && <figcaption className="mt-2 text-sm text-muted">{p.alt}</figcaption>}
    </figure>
  ),
};

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { meta, content } = post;
  return (
    <Container className="pt-32 pb-24">
      <article className="mx-auto max-w-3xl">
        <Link href="/blog" className="text-sm font-semibold text-accent-strong">Kembali ke blog</Link>
        <p className="mt-8 text-sm text-muted">{meta.tag} · {fmtDate(meta.date)} · {meta.status}</p>
        <h1 className="mt-3 text-4xl md:text-5xl">{meta.title}</h1>
        <p className="mt-4 text-lg text-muted">{meta.summary}</p>
        <div className="prose-tt mt-10">
          <MDXRemote source={content} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
        </div>
      </article>
    </Container>
  );
}
