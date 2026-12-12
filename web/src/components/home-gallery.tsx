"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { MapTrifold } from "@phosphor-icons/react";
import { Container, SectionHeading } from "./ui";
import { classNameEn } from "@/lib/home-classes";

const HOME_PHOTOS: Record<string, string> = {
  farmland: "/home/dan-meyers-0AgtPoAARtE-unsplash.jpg",
  port: "/home/albert-stoynov-oL3wEM0JEwQ-unsplash.jpg",
  forest: "/home/irina-iriser-2Y4dE8sdhlc-unsplash.jpg",
  beach: "/home/rowan-heuvel-U6t80TWJ1DM-unsplash.jpg",
  industrial: "/home/patrick-hendry-6xeDIZgoPaw-unsplash.jpg",
  storagetanks: "/home/johan-putter-1lyJZN_8DjI-unsplash.jpg",
  bridge: "/home/wes-hicks-GlIoShgt2PQ-unsplash.jpg",
  river: "/home/azimbek-assarov-IWHcZWkIQxU-unsplash.jpg",
  desert: "/home/ganapathy-kumar-L75D18aVal8-unsplash.jpg",
  airport: "/home/anna-gru-EzTGFKfEdmM-unsplash.jpg",
  school: "/home/erika-fletcher-MZxqc6n9qCw-unsplash.jpg",
  baseballfield: "/home/joshua-peacock-aMuXhFkbxEw-unsplash.jpg",
  playground: "/home/brett-jordan-MLlyFSXH9J4-unsplash.jpg",
  bareland: "/home/frederic-lo-brutto-fg69CCY-UG0-unsplash.jpg",
  center: "/home/gunnar-ridderstrom-iv-IySKQOZA-unsplash.jpg",
  church: "/home/debby-hudson-sgdyBq6kheQ-unsplash.jpg",
  commercial: "/home/lens-fables-8eah_ZJt5cM-unsplash.jpg",
  denseresidential: "/home/rafael-peier-mI_4Sx2kJaE-unsplash.jpg",
  meadow: "/home/claudio-biesele-0eRxPqdVqlM-unsplash.jpg",
  mediumresidential: "/home/chris-grant-NAW-UU2MPHI-unsplash.jpg",
  mountain: "/home/aleks-dahlberg-pVATCBKLH8w-unsplash.jpg",
  park: "/home/ignacio-brosa-vJDbPuxUS_s-unsplash.jpg",
  parking: "/home/m-vMneecAwo34-unsplash.jpg",
  playfields: "/home/william-smith-_Kp1WFKoCRk-unsplash.jpg",
  pond: "/home/goulet-isabelle-t4Rp6r649CE-unsplash.jpg",
  railwaystation: "/home/tomas-anton-escobar-PHyF2mCMei0-unsplash.jpg",
  resort: "/home/bas-van-den-eijkhof-LchLjOB-XvE-unsplash.jpg",
  sparseresidential: "/home/rodney-truitt-jr-D4cnMdekLi0-unsplash.jpg",
  square: "/home/victor-malyushev-Oirxgq5IyCI-unsplash.jpg",
  stadium: "/home/krzysztof-dubiel-hQBIJsBtyBw-unsplash.jpg",
  viaduct: "/home/jordi-vich-navarro-_uNzkJxb8rs-unsplash.jpg",
};

function getHomePhoto(key: string) {
  return HOME_PHOTOS[key] ?? `/photos/${key}.webp`;
}

const ITEMS = [
  { key: "farmland", note: "Petak-petak tanaman yang tersusun rapi, sering dibatasi jalan atau saluran air." },
  { key: "port", note: "Dermaga, kapal, dan derek di tepi air. Kadang tertukar dengan kawasan industri." },
  { key: "forest", note: "Tajuk pohon rapat tanpa pola buatan manusia." },
  { key: "beach", note: "Garis pasir di antara laut dan daratan." },
  { key: "industrial", note: "Bangunan besar beratap seng, cerobong, dan lahan parkir truk." },
  { key: "storagetanks", note: "Tangki bundar berjajar, biasanya di dekat kawasan industri." },
  { key: "bridge", note: "Struktur panjang yang melintasi sungai atau laut." },
  { key: "river", note: "Alur air memanjang dengan tepian yang berkelok." },
  { key: "desert", note: "Hamparan pasir luas dengan sedikit vegetasi." },
  { key: "airport", note: "Landasan pacu panjang dan apron pesawat." },
  { key: "school", note: "Gedung dengan halaman dan lapangan di sekitarnya." },
  { key: "baseballfield", note: "Lapangan berbentuk kipas dengan diamond di sudutnya." },
  { key: "playground", note: "Area bermain kecil di antara taman atau permukiman." },
  { key: "bareland", note: "Hamparan tanah terbuka dengan sedikit vegetasi dan tanpa bangunan." },
  { key: "center", note: "Kawasan pusat kota dengan konsentrasi bangunan dan jaringan jalan yang padat." },
  { key: "church", note: "Bangunan tempat ibadah dengan bentuk atap dan struktur arsitektur yang khas." },
  { key: "commercial", note: "Kawasan perdagangan dan bisnis dengan deretan bangunan komersial serta area parkir." },
  { key: "denseresidential", note: "Permukiman dengan bangunan yang sangat rapat dan ruang terbuka yang terbatas." },
  { key: "meadow", note: "Hamparan padang rumput luas dengan vegetasi rendah dan sedikit pepohonan." },
  { key: "mediumresidential", note: "Permukiman dengan jarak antarrumah sedang, diselingi jalan dan ruang terbuka." },
  { key: "mountain", note: "Bentang alam dengan elevasi tinggi, lereng, dan bentuk permukaan yang tidak rata." },
  { key: "park", note: "Ruang terbuka hijau dengan pepohonan, jalur pejalan kaki, dan area rekreasi." },
  { key: "parking", note: "Area parkir dengan susunan kendaraan dan marka pembatas yang teratur." },
  { key: "playfields", note: "Lapangan olahraga terbuka dengan batas area dan garis permainan yang terlihat jelas." },
  { key: "pond", note: "Badan air berukuran relatif kecil yang dikelilingi daratan atau vegetasi." },
  { key: "railwaystation", note: "Kompleks stasiun dengan jalur rel, peron, dan bangunan pendukung." },
  { key: "resort", note: "Kawasan wisata dengan fasilitas penginapan, ruang rekreasi, dan lanskap yang tertata." },
  { key: "sparseresidential", note: "Permukiman dengan rumah-rumah yang berjauhan dan ruang terbuka yang luas." },
  { key: "square", note: "Ruang publik terbuka di kawasan perkotaan, biasanya dikelilingi bangunan atau jalan." },
  { key: "stadium", note: "Arena olahraga berukuran besar dengan lapangan utama dan tribun penonton." },
  { key: "viaduct", note: "Struktur jalan atau rel layang yang ditopang oleh deretan pilar." },
];

export function HomeGallery() {
  const [i, setI] = useState(0);
  const it = ITEMS[i];
  return (
    <section className="py-20">
      <Container>
        <SectionHeading
          title="Jenis Lahan yang Dikenali"
          icon={<MapTrifold size={26} weight="light" />}
          lead="Kenali 31 jenis lahan dalam dataset RSICD beserta karakteristik visual yang membedakan setiap kelas."
        />
        <div className="relative mt-8 h-[min(56vw,22rem)] overflow-hidden rounded-[var(--radius-card)] bg-surface-2 md:h-[min(48vh,26rem)]">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={it.key}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
            >
              <Image
                src={getHomePhoto(it.key)}
                alt=""
                fill
                sizes="(min-width:1152px) 1100px, 100vw"
                className="object-cover"
                style={it.key === "square" ? { objectPosition: "50% 70%" } : undefined}
              />
            </motion.div>
          </AnimatePresence>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 max-w-md text-white md:inset-x-8 md:bottom-7">
            <p className="text-xl font-medium md:text-2xl">{classNameEn(it.key)}</p>
            <p className="mt-1.5 text-sm font-light text-white/90 md:text-base">{it.note}</p>
          </div>
        </div>
        <div role="tablist" aria-label="Pilih jenis lahan" className="mt-3 flex gap-2 overflow-x-auto p-1 pb-2">
          {ITEMS.map((x, idx) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={idx === i}
              aria-label={classNameEn(x.key)}
              onClick={() => setI(idx)}
              className={`relative h-12 w-[4.5rem] shrink-0 overflow-hidden rounded-lg transition-all duration-300 md:h-14 md:w-20 ${
                idx === i ? "ring-2 ring-accent ring-offset-2" : "opacity-60 hover:opacity-100"
              }`}
            >
              <Image
                src={getHomePhoto(x.key)}
                alt=""
                fill
                sizes="112px"
                className="object-cover"
              />
              </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Foto ilustrasi untuk setiap kelas, bukan citra asli dari dataset RSICD.</p>
      </Container>
    </section>
  );
}
