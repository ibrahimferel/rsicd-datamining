import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { Container } from "./ui";
import { BrandLockup } from "./brand";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-line bg-surface-2/60">
      <Container className="grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <BrandLockup />
          <p className="mt-5 max-w-xs text-sm text-muted">
            Mengenali jenis lahan dari satu citra udara, lengkap dengan deskripsi serupa dari data latih.
          </p>
          <p className="mt-5 max-w-xs text-sm font-semibold text-ink">
            Prototipe akademik, bukan untuk keputusan operasional.
          </p>
        </div>

        <nav aria-label="Halaman" className="md:col-span-2">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Halaman</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="transition-colors hover:text-ink">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Proyek</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>
              <a href={SITE.repo} target="_blank" rel="noreferrer" className="transition-colors hover:text-ink">
                Repositori GitHub
              </a>
            </li>
            <li>Institut Teknologi Sepuluh Nopember</li>
            <li>Mata kuliah Data Mining</li>
            <li>Kelompok RARA</li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Kredit dan privasi</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>
              Dataset{" "}
              <a href={SITE.datasetRepo} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-ink">
                RSICD
              </a>{" "}
              (Lu dkk., IEEE TGRS, 2018)
            </li>
            <li>Citra yang Anda unggah dikirim ke server model untuk dianalisis dan tidak disimpan oleh situs ini.</li>
            <li>
              <a href={`${SITE.repo}/issues`} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-ink">
                Hubungi tim lewat GitHub
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="py-5 text-xs text-muted">© 2026 Kelompok RARA, Institut Teknologi Sepuluh Nopember.</Container>
      </div>
    </footer>
  );
}
