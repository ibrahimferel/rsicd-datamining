/** Nama kelas RSICD (31 kelas pada data proyek) beserta padanan bahasa Indonesia. */
export const CLASS_ID: Record<string, string> = {
  airport: "Bandar udara",
  bareland: "Lahan terbuka",
  baseballfield: "Lapangan bisbol",
  beach: "Pantai",
  bridge: "Jembatan",
  center: "Kawasan pusat",
  church: "Gereja",
  commercial: "Kawasan komersial",
  denseresidential: "Permukiman padat",
  desert: "Gurun",
  farmland: "Lahan pertanian",
  forest: "Hutan",
  industrial: "Kawasan industri",
  meadow: "Padang rumput",
  mediumresidential: "Permukiman sedang",
  mountain: "Pegunungan",
  park: "Taman",
  parking: "Tempat parkir",
  playfields: "Lapangan olahraga",
  playground: "Lapangan bermain",
  pond: "Kolam",
  port: "Pelabuhan",
  railwaystation: "Stasiun kereta",
  resort: "Resor",
  river: "Sungai",
  school: "Sekolah",
  sparseresidential: "Permukiman jarang",
  square: "Alun-alun",
  stadium: "Stadion",
  storagetanks: "Tangki penyimpanan",
  viaduct: "Jalan layang",
};

export const CLASS_KEYS = Object.keys(CLASS_ID);

export function classNameId(key: string): string {
  return CLASS_ID[key] ?? key;
}

export function classImage(key: string): string {
  return `/classes/${key}.webp`;
}
