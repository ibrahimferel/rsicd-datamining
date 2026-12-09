import { Container, SectionHeading } from "./ui";
import { Reveal } from "./reveal";
import { FINAL } from "@/data/metrics";

function Step({ title, sub, tone = "plain" }: { title: string; sub: string; tone?: "plain" | "accent" | "warm" }) {
  const t =
    tone === "accent"
      ? "bg-accent text-on-accent"
      : tone === "warm"
        ? "bg-warm text-white"
        : "bg-surface text-ink ring-1 ring-line";
  return (
    <div className={`rounded-[var(--radius-inner)] px-5 py-4 ${t}`}>
      <p className="font-display text-lg font-bold leading-tight">{title}</p>
      <p className={`mt-1 text-sm ${tone === "plain" ? "text-muted" : "opacity-85"}`}>{sub}</p>
    </div>
  );
}

function Join() {
  return <div aria-hidden className="mx-auto h-5 w-px bg-line" />;
}

export function HomeFlow() {
  const wImg = String(FINAL.wImg).replace(".", ",");
  const wTxt = String(+(1 - FINAL.wImg).toFixed(2)).replace(".", ",");
  return (
    <section id="cara-kerja" className="scroll-mt-24 py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            title="Dua jalur, satu keputusan"
            lead="Citra dan teks menilai terpisah. Hasilnya digabung dengan bobot, lalu keluar satu label."
          />
        </Reveal>

        <Reveal delay={0.1} className="mt-14">
          <div className="grid items-start gap-6 md:grid-cols-2">
            <div className="rounded-[var(--radius-card)] bg-surface-2 p-5 md:p-6">
              <p className="mb-4 text-sm font-semibold text-accent-strong">Jalur citra</p>
              <Step title="Citra satelit" sub="Diubah ke 224 × 224 piksel." />
              <Join />
              <Step title="MobileNetV3 parsial" sub="Blok akhirnya ikut dilatih ulang." />
              <Join />
              <Step title="Probabilitas citra" sub="Nilai untuk 31 jenis lahan." tone="accent" />
            </div>
            <div className="rounded-[var(--radius-card)] bg-surface-2 p-5 md:p-6">
              <p className="mb-4 text-sm font-semibold text-warm">Jalur teks</p>
              <Step title="MobileNetV3 beku" sub="Mengambil ciri citra tanpa dilatih lagi." />
              <Join />
              <Step title="Caption tetangga" sub="Mencari citra mirip di data latih, lalu memakai caption manusianya." />
              <Join />
              <Step title="TF-IDF dan regresi logistik" sub="Menilai jenis lahan dari teks caption." />
              <Join />
              <Step title="Probabilitas teks" sub="Nilai untuk 31 jenis lahan." tone="warm" />
            </div>
          </div>
          <div aria-hidden className="mx-auto h-8 w-px bg-line" />
          <div className="mx-auto max-w-xl">
            <Step
              title="Voting berbobot"
              sub={`Bobot citra ${wImg}, bobot teks ${wTxt}. Bobot dipilih dari data validasi.`}
              tone="plain"
            />
            <Join />
            <Step title="Label jenis lahan" sub="Satu label dengan tingkat keyakinan." tone="accent" />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
