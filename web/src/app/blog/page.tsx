import type { Metadata } from "next";
import { getPosts } from "@/lib/blog";
import { Container } from "@/components/ui";
import { BlogIndex } from "@/components/blog/blog-index";

export const metadata: Metadata = {
  title: "Blog",
  description: "Dokumentasi proyek TerraTutur mengenai dataset RSICD, lima skenario pengujian, dan hasil model final.",
};

export default function BlogPage() {
  const posts = getPosts();
  return (
    <Container className="pt-32 pb-24">
      <header>
        <div>
          <h1 className="text-4xl md:text-6xl">Project <span className="text-accent">Documentation</span></h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Kumpulan tulisan mengenai dataset RSICD, lima skenario pengujian, dan hasil model final pada proyek akhir Data Mining
            kami.
          </p>
        </div>
      </header>
      <BlogIndex posts={posts} />
    </Container>
  );
}
