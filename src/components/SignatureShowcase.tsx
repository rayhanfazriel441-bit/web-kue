import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { CakeCategory } from '../types/bakery';
import { HERO_CAKE_IMAGE } from '../data/products';
import { ScrubbedText } from './ScrubbedText';
import { SafeImage } from './SafeImage';

interface MaskedWordmarkRevealProps {
  imageSrc: string;
}

export function MaskedWordmarkReveal({ imageSrc }: MaskedWordmarkRevealProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const wordScale = useTransform(smooth, [0, 0.55, 1], [0.78, 1.0, 1.1]);
  const wordOpacity = useTransform(smooth, [0, 0.25, 0.85, 1], [0.25, 1, 1, 0.9]);
  const bgPositionY = useTransform(smooth, [0, 1], ['25%', '75%']);
  const subtitleOpacity = useTransform(smooth, [0.18, 0.45, 0.9], [0, 1, 1]);
  const subtitleY = useTransform(smooth, [0.18, 0.45], [22, 0]);
  const backdropScale = useTransform(smooth, [0, 1], [1.0, 1.08]);

  return (
    <section
      ref={sectionRef}
      aria-label="Identitas Rumah Kue Nirmala"
      className="relative h-[165vh] bg-[#ECEAE6]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col items-center justify-center px-4">
        {/* Soft atmospheric photo layer underneath */}
        <motion.div
          style={{ scale: backdropScale }}
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.14] pointer-events-none"
        >
          <img
            src={imageSrc}
            alt=""
            className="w-full h-full object-cover blur-[1px]"
          />
        </motion.div>

        {/* Monumental photographic masked wordmark */}
        <motion.div
          style={{ scale: wordScale, opacity: wordOpacity }}
          className="relative z-10 text-center select-none will-change-transform"
        >
          <motion.span
            style={{
              backgroundImage: `url(${imageSrc})`,
              backgroundSize: 'cover',
              backgroundPositionX: '50%',
              backgroundPositionY: bgPositionY,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
            className="block font-sans font-extrabold tracking-[-0.045em] leading-[0.88] text-[clamp(4.2rem,17vw,15.5rem)]"
          >
            NIRMALA
          </motion.span>
        </motion.div>

        <motion.div
          style={{ opacity: subtitleOpacity, y: subtitleY }}
          className="relative z-10 mt-6 md:mt-8 text-center"
        >
          <p className="font-display text-xl sm:text-2xl md:text-3xl font-normal text-[#1A1715] tracking-tight">
            Rumah Kue Artisan Jakarta
          </p>
          <p className="mt-2 text-xs sm:text-sm text-[#5C5550] tracking-[0.02em]">
            Mentega asli · Kakao Sulawesi · Panggang setiap subuh
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export function ChevronMotionBand() {
  const bandRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  const xFirst = useTransform(smooth, [0, 0.55, 1], [-120, 0, 28]);
  const xSecond = useTransform(smooth, [0, 0.55, 1], [-200, 0, 44]);
  const xThird = useTransform(smooth, [0, 0.55, 1], [-280, 0, 60]);

  const chevrons = [
    {
      image: '/src/assets/images/cake_berry_shortcake_1798339582159.jpg',
      alt: 'Strawberry Chantilly Shortcake segar berlapis krim putih',
      x: xFirst,
      label: 'Lapis Segar',
    },
    {
      image: '/src/assets/images/cake_burnt_cheesecake_1798339581388.jpg',
      alt: 'Basque Burnt Cheesecake karamel panggang bersuhu tinggi',
      x: xSecond,
      label: 'Panggang Presisi',
    },
    {
      image: '/src/assets/images/cake_matcha_opera_1798339582883.jpg',
      alt: 'Opera Matcha Cokelat tujuh lapis geometris',
      x: xThird,
      label: 'Potongan Rapi',
    },
  ];

  return (
    <section
      ref={bandRef}
      className="bg-[#FAFAFA] border-t border-[#E5E3DF] py-20 md:py-28 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#5C5550]">
            Lebih Dari Sekadar Kue Manis
          </p>
          <ScrubbedText
            as="h2"
            text="Setiap lapisan dirancang dengan takaran gula tenang, mentega asli, dan potongan yang bersih."
            className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-normal text-[#1A1715] leading-[1.12] tracking-tight text-balance"
          />
        </div>

        {/* Interlocking scroll-driven photographic chevron windows */}
        <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 items-stretch">
          {chevrons.map((item, index) => (
            <motion.div
              key={item.label}
              style={{ x: item.x }}
              className={`relative aspect-[16/11] md:aspect-[4/3] will-change-transform ${
                index > 0 ? 'md:-ml-10' : ''
              }`}
            >
              <div
                className="w-full h-full overflow-hidden bg-[#E5E3DF] relative group"
                style={{
                  clipPath:
                    'polygon(0% 0%, 84% 0%, 100% 50%, 84% 100%, 0% 100%, 16% 50%)',
                }}
              >
                <SafeImage
                  src={item.image}
                  alt={item.alt}
                  fallbackTitle={item.label}
                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent flex items-end justify-center pb-5 px-6">
                  <span className="text-xs font-medium text-white tracking-[0.02em]">
                    0{index + 1}. {item.label}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 md:mt-12 md:max-w-xl md:ml-auto">
          <ScrubbedText
            text="Kami tidak sekadar membuat kue untuk difoto. Kami memanggang sajian yang ringan dinikmati sampai suapan terakhir bersama orang-orang terdekat Anda."
            className="text-base md:text-lg text-[#1A1715] leading-relaxed"
          />
        </div>
      </div>
    </section>
  );
}

interface DarkServiceIndexProps {
  onSelectCategory: (category: CakeCategory) => void;
  onOpenCustom: () => void;
}

const SERVICE_ROWS: {
  number: string;
  title: string;
  description: string;
  image: string;
  category?: CakeCategory;
  isCustom?: boolean;
}[] = [
  {
    number: '01',
    title: 'Tart',
    description:
      'Kue tart ulang tahun & Basque burnt cheesecake dengan krim segar ringan dan buah pilihan.',
    image: HERO_CAKE_IMAGE,
    category: 'Kue Tart',
  },
  {
    number: '02',
    title: 'Bolu',
    description:
      'Lapis legit mentega klasik 18 lapis serta Opera matcha cokelat tujuh lapis presisi.',
    image: '/src/assets/images/cake_lapis_legit_1798339583558.jpg',
    category: 'Bolu & Lapis',
  },
  {
    number: '03',
    title: 'Hampers',
    description:
      'Kotak kain linen berisi croissant mentega, cookies cokelat hitam, dan financier almond.',
    image: '/src/assets/images/pastry_hampers_box_1798339583823.jpg',
    category: 'Hampers & Pastry',
  },
  {
    number: '04',
    title: 'Custom',
    description:
      'Rancang ukuran, rasa bolu, isian krim, hingga ucapan khusus untuk perayaan spesial Anda.',
    image: '/src/assets/images/cake_berry_shortcake_1798339582159.jpg',
    isCustom: true,
  },
];

export function DarkServiceIndex({
  onSelectCategory,
  onOpenCustom,
}: DarkServiceIndexProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      aria-label="Layanan dan kategori utama"
      className="bg-[#12100E] text-[#F5F3EF] py-20 md:py-28 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#F5F3EF]/15">
          <div>
            <p className="text-xs font-medium text-[#B8B0A8]">
              Layanan Dapur Nirmala
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl font-normal leading-tight text-balance">
              Cara Kami Menyiapkan Kue Anda
            </h2>
          </div>

          <div className="hidden lg:block w-52 h-32 rounded-sm overflow-hidden bg-[#1E1A17] shrink-0">
            <motion.img
              key={SERVICE_ROWS[activeIndex].image}
              src={SERVICE_ROWS[activeIndex].image}
              alt={SERVICE_ROWS[activeIndex].title}
              initial={{ opacity: 0.25, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="divide-y divide-[#F5F3EF]/15">
          {SERVICE_ROWS.map((row, idx) => {
            const isActive = idx === activeIndex;
            return (
              <motion.button
                key={row.number}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => {
                  if (row.isCustom) {
                    onOpenCustom();
                  } else if (row.category) {
                    onSelectCategory(row.category);
                  }
                }}
                className="group w-full py-7 md:py-9 text-left grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center cursor-pointer transition-colors"
              >
                <div className="md:col-span-5 flex items-baseline gap-5">
                  <span className="text-xs font-medium text-[#B8B0A8] tabular-nums shrink-0">
                    {row.number}.
                  </span>
                  <p className="text-sm text-[#C9C2BA] leading-relaxed max-w-sm">
                    {row.description}
                  </p>
                </div>

                <div className="md:col-span-7 flex items-center justify-between gap-4">
                  <span
                    className={`font-sans font-bold tracking-[-0.03em] text-[clamp(2.5rem,6.5vw,5.25rem)] leading-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive
                        ? 'text-white translate-x-2'
                        : 'text-[#F5F3EF]/45 group-hover:text-white group-hover:translate-x-2'
                    }`}
                  >
                    {row.title}
                  </span>
                  <ArrowRight
                    className={`w-7 h-7 md:w-10 md:h-10 shrink-0 stroke-[1.5] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive
                        ? 'text-white translate-x-1'
                        : 'text-[#F5F3EF]/40 group-hover:text-white group-hover:translate-x-1.5'
                    }`}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
