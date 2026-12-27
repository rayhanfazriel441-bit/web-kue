import type { CakeCategory, CakeProduct } from '../types/bakery';

export const HERO_CAKE_IMAGE =
  '/src/assets/images/hero_artisan_cake_1798339582504.jpg';

export const FREE_DELIVERY_THRESHOLD = 350000;
export const FLAT_DELIVERY_FEE = 25000;

export const CATEGORIES: CakeCategory[] = [
  'Semua',
  'Kue Tart',
  'Bolu & Lapis',
  'Hampers & Pastry',
];

export const PRODUCTS: CakeProduct[] = [
  {
    id: 'cacao-hazelnut-torte',
    slug: 'torte-cokelat-hazelnut',
    name: 'Torte Cokelat Hazelnut',
    category: 'Kue Tart',
    image: HERO_CAKE_IMAGE,
    imageAlt:
      'Torte cokelat hitam lapis krim hazelnut dengan taburan kacang panggang dan buah ara segar di atas alas batu',
    tag: 'Favorit Dapur',
    availability: 'Tersedia H+1',
    shortDescription:
      'Cokelat hitam 70% dengan mousse hazelnut panggang dan glasir kakao mengilap.',
    description:
      'Diracik menggunakan cokelat couverture asal Sulawesi 70% dan praline hazelnut panggang sendiri. Tekstur bolu cokelat lembap berpadu dengan lapisan krim ringan yang tidak berlebihan rasa manisnya.',
    ingredients: [
      'Cokelat hitam Sulawesi 70%',
      'Hazelnut panggang Piedmont',
      'Mentega tawar Prancis',
      'Telur ayam kampung',
      'Buah ara segar musiman',
    ],
    storageNote: 'Simpan di lemari pendingin (2–5°C). Baik dikonsumsi dalam 3 hari.',
    popularity: 98,
    isBirthdayReady: true,
    sizes: [
      { id: '16cm', label: '16 cm', servingInfo: '6–8 potong', price: 295000 },
      { id: '20cm', label: '20 cm', servingInfo: '10–12 potong', price: 420000 },
      { id: '24cm', label: '24 cm', servingInfo: '16–20 potong', price: 560000 },
    ],
  },
  {
    id: 'strawberry-chantilly',
    slug: 'strawberry-chantilly-shortcake',
    name: 'Strawberry Chantilly Shortcake',
    category: 'Kue Tart',
    image: '/src/assets/images/cake_berry_shortcake_1798339582159.jpg',
    imageAlt:
      'Kue bolu vanila lembut berlapis krim chantilly putih dengan potongan stroberi segar di atas piring keramik',
    tag: 'Tersedia Hari Ini',
    availability: 'Tersedia Hari Ini',
    shortDescription:
      'Bolu spons lembut beraroma vanila dengan krim segar ringan dan stroberi petik pagi.',
    description:
      'Terinspirasi dari patisserie klasik dengan kadar gula terkendali. Setiap lapis spons dibasahi sirup vanila Madagaskar tipis, lalu diisi irisan stroberi segar Lembang dan krim chantilly segar.',
    ingredients: [
      'Stroberi segar Lembang',
      'Krim segar hewani (dairy cream)',
      'Ekstrak vanila Madagaskar',
      'Tepung terigu protein rendah',
      'Gula tebu halus',
    ],
    storageNote: 'Sajikan dingin untuk tekstur terbaik. Tahan hingga 2 hari di kulkas.',
    popularity: 95,
    isBirthdayReady: true,
    sizes: [
      { id: '16cm', label: '16 cm', servingInfo: '6–8 potong', price: 275000 },
      { id: '20cm', label: '20 cm', servingInfo: '10–12 potong', price: 395000 },
      { id: '24cm', label: '24 cm', servingInfo: '16–20 potong', price: 530000 },
    ],
  },
  {
    id: 'basque-burnt-cheesecake',
    slug: 'basque-burnt-cheesecake',
    name: 'Basque Burnt Cheesecake',
    category: 'Kue Tart',
    image: '/src/assets/images/cake_burnt_cheesecake_1798339581388.jpg',
    imageAlt:
      'Basque burnt cheesecake utuh dengan permukaan karamel kecokelatan dan satu potongan menampilkan bagian dalam lembut',
    tag: 'Terlaris',
    availability: 'Tersedia Hari Ini',
    shortDescription:
      'Permukaan karamel panggang bersuhu tinggi dengan bagian tengah lembut dan sedikit lumer.',
    description:
      'Dipanggang pada suhu 235°C untuk menghadirkan aroma karamel khas di bagian atas sementara bagian tengah tetap lembut bak custard keju. Tanpa alas biskuit, menonjolkan rasa krim keju murni.',
    ingredients: [
      'Krim keju Australia',
      'Krim segar 35%',
      'Telur omega segar',
      'Gula pasir halus',
      'Garam laut tipis',
    ],
    storageNote: 'Keluarkan 15 menit sebelum disantap. Tahan hingga 4 hari di kulkas.',
    popularity: 99,
    isBirthdayReady: true,
    sizes: [
      { id: '15cm', label: '15 cm', servingInfo: '4–6 potong', price: 215000 },
      { id: '18cm', label: '18 cm', servingInfo: '8–10 potong', price: 295000 },
      { id: '22cm', label: '22 cm', servingInfo: '12–16 potong', price: 410000 },
    ],
  },
  {
    id: 'matcha-dark-opera',
    slug: 'opera-matcha-cokelat',
    name: 'Opera Matcha Cokelat',
    category: 'Bolu & Lapis',
    image: '/src/assets/images/cake_matcha_opera_1798339582883.jpg',
    imageAlt:
      'Kue opera persegi dengan lapisan spons hijau matcha Uji, ganache cokelat hitam, dan glasir cokelat mengilap',
    availability: 'Tersedia H+1',
    shortDescription:
      'Tujuh lapis presisi bolu almond matcha Uji, ganache cokelat hitam, dan glasir mengilap.',
    description:
      'Memadukan rasa pahit aromatik bubuk matcha grade seremonial dari Uji dengan kelembutan ganache cokelat hitam. Potongan geometris rapi menjadikannya sajian elegan untuk jamuan teh maupun hadiah.',
    ingredients: [
      'Bubuk matcha Uji Jepang',
      'Tepung almond murni',
      'Cokelat hitam 64%',
      'Mentega Eropa tanpa garam',
      'Sirup gula tipis',
    ],
    storageNote: 'Simpan dalam wadah tertutup di lemari pendingin hingga 3 hari.',
    popularity: 88,
    isBirthdayReady: true,
    sizes: [
      { id: 'loaf-s', label: 'Mini Loaf (12 × 6 cm)', servingInfo: '4 potong', price: 165000 },
      { id: 'loaf-l', label: 'Whole Loaf (20 × 10 cm)', servingInfo: '8–10 potong', price: 310000 },
      { id: 'party', label: 'Celebration (20 × 20 cm)', servingInfo: '16 potong', price: 540000 },
    ],
  },
  {
    id: 'lapis-legit-klasik',
    slug: 'lapis-legit-mentega-klasik',
    name: 'Lapis Legit Mentega Klasik',
    category: 'Bolu & Lapis',
    image: '/src/assets/images/cake_lapis_legit_1798339583558.jpg',
    imageAlt:
      'Potongan kue lapis legit klasik dengan lapisan keemasan rapi di atas piring keramik warna gading',
    tag: 'Resep Warisan',
    availability: 'Tersedia Hari Ini',
    shortDescription:
      'Dipanggang perlahan 18 lapis menggunakan mentega asli dan rempah kayu manis lembut.',
    description:
      'Setiap loyang membutuhkan waktu lebih dari tiga jam pemanggangan berlapis dengan api atas terkendali. Aroma kapulaga, kayu manis, dan mentega berkualitas berpadu lembut tanpa berminyak berlebihan.',
    ingredients: [
      'Mentega asli pilihan (Wijsman & tawar)',
      'Kuning telur ayam kampung',
      'Rempah spekuk alami',
      'Susu kental manis ringan',
      'Gula halus alami',
    ],
    storageNote: 'Simpan pada suhu ruang sejuk hingga 5 hari atau kulkas hingga 14 hari.',
    popularity: 92,
    isBirthdayReady: false,
    sizes: [
      { id: 'half', label: 'Setengah Loyang (20 × 10 cm)', servingInfo: '10–12 iris', price: 265000 },
      { id: 'full', label: 'Satu Loyang (20 × 20 cm)', servingInfo: '22–26 iris', price: 495000 },
    ],
  },
  {
    id: 'hampers-pastry-linen',
    slug: 'kotak-hampers-pastry-linen',
    name: 'Kotak Hampers Pastry Linen',
    category: 'Hampers & Pastry',
    image: '/src/assets/images/pastry_hampers_box_1798339583823.jpg',
    imageAlt:
      'Kotak hampers kain linen terbuka berisi croissant mentega, cookies cokelat hitam, dan financier almond',
    tag: 'Siap Hadiah',
    availability: 'Tersedia H+1',
    shortDescription:
      'Paket croissant mentega, cookies cokelat hitam, dan financier almond dalam kotak kain linen.',
    description:
      'Dirancang khusus sebagai buah tangan maupun bingkisan acara kantor. Dikemas rapi dalam kotak berlapis kain linen abu-abu dengan kertas roti tanpa pemutih serta kartu ucapan cetak sesuai permintaan.',
    ingredients: [
      'Tepung croissant Prancis',
      'Mentega laminasi 84% lemak',
      'Keping cokelat hitam panggang',
      'Bubuk almond & putih telur',
      'Madu hutan lokal',
    ],
    storageNote: 'Croissant dan pastry paling nikmat dipanaskan kembali 4 menit di oven 170°C.',
    popularity: 90,
    isBirthdayReady: false,
    sizes: [
      { id: 'reguler', label: 'Kotak Reguler (12 pcs)', servingInfo: '3 croissant · 4 cookies · 5 financier', price: 285000 },
      { id: 'besar', label: 'Kotak Keluarga (20 pcs)', servingInfo: '6 croissant · 6 cookies · 8 financier', price: 445000 },
    ],
  },
];

export const CRAFTSMANSHIP_PILLARS = [
  {
    number: '01.',
    title: 'Mentega & Cokelat Asli',
    description:
      'Seluruh adonan menggunakan mentega tawar berkualitas tinggi dan kakao Sulawesi tanpa margarin ataupun perisa sintetis.',
  },
  {
    number: '02.',
    title: 'Dipanggang Setiap Subuh',
    description:
      'Produksi dimulai pukul 04.30 WIB agar setiap pesanan tiba dengan aroma segar dan tekstur terbaik di hari yang sama.',
  },
  {
    number: '03.',
    title: 'Rasa Manis Seimbang',
    description:
      'Takaran gula dirancang lebih rendah dibanding kue komersial sehingga rasa susu, keju, matcha, dan buah tetap menonjol.',
  },
  {
    number: '04.',
    title: 'Pengantaran Berpendingin',
    description:
      'Kue tart dikirim menggunakan kotak berinsulasi dan ice pack melalui kurir instan agar bentuk tetap utuh sampai di rumah.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Sebelumnya selalu ragu pesan kue ulang tahun lewat online karena takut kemanisan atau rusak di jalan. Torte Cokelat Hazelnut dari Nirmala tiba sangat rapi, rasanya pekat tanpa bikin eneg, dan seluruh tamu langsung menanyakan tempat belinya.',
    name: 'Nadia Kartika',
    role: 'Arsitek Interior, Kebayoran Baru',
  },
  {
    quote:
      'Kami rutin memesan Kotak Hampers Pastry Linen untuk klien akhir tahun. Kemasannya tenang dan berkelas, croissant tetap renyah saat dihangatkan ulang, dan koordinasi pengiriman ke empat kantor berbeda selesai tepat waktu.',
    name: 'Rendra Pratama',
    role: 'Direktur Operasional, Studio Aksara Jakarta',
  },
];
