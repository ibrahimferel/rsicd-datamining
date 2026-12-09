import { HomeHero } from "@/components/home-hero";
import { HomeHowItWorks } from "@/components/home-howitworks";
import { HomeName } from "@/components/home-name";
import { HomeDemo } from "@/components/home-demo";
import { HomeResults } from "@/components/home-results";
import { HomeGallery } from "@/components/home-gallery";
import { HomeUses, HomeLimits, HomeTools, HomeTeam, HomeCta } from "@/components/home-more";

export default function Home() {
  return (
    <>
      <HomeHero />
      <HomeName />
      <HomeHowItWorks />
      <HomeDemo />
      <HomeResults />
      <HomeGallery />
      <HomeUses />
      <HomeLimits />
      <HomeTools />
      <HomeTeam />
      <HomeCta />
    </>
  );
}
