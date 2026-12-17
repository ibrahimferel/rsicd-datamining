import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "@phosphor-icons/react/dist/ssr";
import { Predictor } from "@/components/predictor";
import { Container } from "@/components/ui";
import styles from "./product.module.css";

const description =
  "Unggah citra udara untuk mengenali jenis lahannya dan melihat deskripsi dari citra serupa dalam dataset RSICD.";

export const metadata: Metadata = {
  title: "Produk",
  description,
};

export default function ProductPage() {
  return (
    <div className="bg-[#f4f7f3]">
      <Container className="pt-24 pb-16 md:pt-28 md:pb-24">
        <header className={`${styles.hero} grid overflow-hidden rounded-[var(--radius-card)] bg-[#1f503c] text-white md:grid-cols-2`}>
          <div className={`${styles.intro} px-6 py-8 sm:px-9 md:px-10 md:py-9 lg:px-12`}>
            <h1 className="max-w-[12ch] text-[clamp(2.35rem,5vw,4.25rem)] leading-[0.99] tracking-[-0.045em]">
              Klasifikasi jenis lahan
            </h1>
            <p className="mt-5 max-w-[32ch] text-base leading-relaxed text-[#edf5eb]">
              Unggah citra udara untuk mengenali satu dari 31 jenis lahan dan melihat deskripsi dari citra serupa.
            </p>
            <a
              href="#klasifikasi"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#eaf3e6] px-5 py-2 text-sm font-medium text-[#1f503c] transition-[background-color,translate] hover:bg-white focus-visible:outline-white motion-safe:hover:-translate-y-px motion-safe:active:translate-y-px"
            >
              Mulai klasifikasi
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="relative aspect-[2.25] overflow-hidden bg-[#173c2d] md:aspect-auto">
            <Image
              src="/home/rodney-truitt-jr-D4cnMdekLi0-unsplash.jpg"
              alt="Pemandangan dari udara dengan jalan yang membelah pepohonan"
              fill
              loading="eager"
              sizes="(min-width: 1152px) 544px, (min-width: 768px) 50vw, 100vw"
              className={`${styles.photo} object-cover object-[50%_46%]`}
            />
            <div className={styles.reticle} aria-hidden="true">
              <span />
            </div>
          </div>
        </header>

        <div id="klasifikasi" tabIndex={-1} className="mt-6 scroll-mt-20 md:mt-8">
          <Predictor />
        </div>
      </Container>
    </div>
  );
}
