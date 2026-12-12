import { ButtonLink } from "./ui";
import { Reveal } from "./reveal";
import { BrandLockup } from "./brand";

export function HomeHero() {
  return (
    <section className="relative flex min-h-[100dvh] items-center overflow-hidden bg-[#1c2a1f]">
      <video
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source
          src="/home/spring-river-flowing.3840x2160.mp4"
          type="video/mp4"
        />
      </video>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />
      <div className="relative mx-auto w-full max-w-6xl px-5 pt-24 pb-16 md:px-8">
        <Reveal>
          <BrandLockup light size={34} />
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="mt-8 max-w-2xl text-[2.9rem] leading-[1.04] text-white md:text-[4.2rem]">
            Kenali Jenis Lahan <span className="font-bold">dari Satu Citra.</span>
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mt-6 max-w-xl text-lg font-light text-white/90 md:text-xl">
            Unggah citra udara dan kenali jenis lahannya melalui analisis citra dan teks berbasis ensemble learning.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/product" variant="soft">Coba Sekarang</ButtonLink>
            <ButtonLink href="#cara-kerja" variant="glass">Lihat Cara Kerja</ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
