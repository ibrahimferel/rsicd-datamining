import { HomeHero } from "@/components/home-hero";
import { HomeFlow } from "@/components/home-flow";
import { HomeDemo } from "@/components/home-demo";
import { HomeResults } from "@/components/home-results";
import { HomeUseCases, HomeTools, HomeTeam } from "@/components/home-more";
import { Container, ButtonLink } from "@/components/ui";

export default function Home() {
  return (
    <>
      <HomeHero />
      <HomeFlow />
      <HomeDemo />
      <HomeResults />
      <HomeUseCases />
      <HomeTools />
      <HomeTeam />
      <section className="py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-card)] bg-accent p-8 text-on-accent md:flex-row md:items-center md:p-12">
            <h2 className="max-w-md text-3xl text-on-accent md:text-4xl">Coba dengan citra Anda sendiri</h2>
            <ButtonLink href="/product" variant="dark">Buka halaman produk</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
