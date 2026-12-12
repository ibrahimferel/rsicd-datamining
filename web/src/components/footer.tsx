
import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { Container } from "./ui";
import { BrandLockup } from "./brand";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <Container className="grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <BrandLockup />
          <p className="mt-5 max-w-xs text-sm text-muted">
            Klasifikasi jenis lahan berdasarkan analisis citra udara dan teks menggunakan pendekatan ensemble learning.
          </p>
        </div>

        <nav aria-label="Halaman" className="md:col-span-2">
          <h2 className="font-sans text-sm font-medium tracking-normal text-ink">Halaman</h2>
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
          <h2 className="font-sans text-sm font-medium tracking-normal text-ink">Proyek</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>
              <a href={SITE.repo} target="_blank" rel="noreferrer" className="transition-colors hover:text-ink">
                GitHub Repository
              </a>
            </li>
            <li>Institut Teknologi Sepuluh Nopember</li>
            <li>Mata Kuliah Data Mining</li>
            <li>Tim TerraTutur</li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-sans text-sm font-medium tracking-normal text-ink">Referensi dan Privasi</h2>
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
                Hubungi Tim melalui GitHub
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="py-5 text-xs text-muted">© 2026 Tim TerraTutur, Institut Teknologi Sepuluh Nopember.</Container>
      </div>
    </footer>
  );
}
