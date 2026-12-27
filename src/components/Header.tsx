import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  ordersCount: number;
  showBanner: boolean;
  onDismissBanner: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenCustom: () => void;
  onNavigateCatalog: (filterBirthday?: boolean) => void;
}

export function Header({
  cartCount,
  ordersCount,
  showBanner,
  onDismissBanner,
  onOpenCart,
  onOpenOrders,
  onOpenCustom,
  onNavigateCatalog,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (cartCount === 0) return;
    setCartPulse(true);
    const timer = window.setTimeout(() => setCartPulse(false), 320);
    return () => window.clearTimeout(timer);
  }, [cartCount]);

  const handleLinkClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <div className="sticky top-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-[#E5E3DF]">
      <AnimatePresence initial={false}>
        {showBanner && (
          <motion.div
            key="promo-banner"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#1A1715] text-[#F5F3EF] text-xs px-4 h-9 flex items-center justify-center relative"
          >
            <p className="truncate pr-7 text-center tracking-[0.01em]">
              Gratis ongkos kirim area Jakarta untuk pemesanan di atas Rp 350.000
            </p>
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Tutup pengumuman"
              className="absolute right-3 p-1 text-[#F5F3EF]/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element display wordmark */}
        <a
          href="#beranda"
          className="font-display text-2xl font-semibold tracking-tight text-[#1A1715] whitespace-nowrap shrink-0 transition-opacity hover:opacity-75"
        >
          Nirmala
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5550]"
        >
          <button
            type="button"
            onClick={() => onNavigateCatalog(false)}
            className="hover:text-[#1A1715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Koleksi
          </button>
          <button
            type="button"
            onClick={onOpenCustom}
            className="hover:text-[#1A1715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kue Custom
          </button>
          <a
            href="#cerita"
            className="hover:text-[#1A1715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tentang Kami
          </a>
          <button
            type="button"
            onClick={onOpenOrders}
            className="hover:text-[#1A1715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            {ordersCount > 0 ? `Pesanan (${ordersCount})` : 'Pesanan'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={onOpenCart}
            animate={cartPulse ? { scale: [1, 1.07, 1] } : { scale: 1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Keranjang ({cartCount})</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1A1715] hover:bg-[#F2F2F0] rounded-md transition-colors shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </div>
      </header>

      {/* Scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        className="h-[2px] w-full bg-[#4A2C2A] origin-left pointer-events-none"
        style={{ scaleX: smoothProgress }}
      />

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.nav
            key="mobile-nav"
            aria-label="Navigasi seluler"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[#E5E3DF] bg-[#FAFAFA] px-5 py-3 flex flex-col gap-1"
          >
            <button
              type="button"
              onClick={() => handleLinkClick(() => onNavigateCatalog(false))}
              className="text-left py-2.5 text-sm font-medium text-[#1A1715] border-b border-[#E5E3DF]/70 cursor-pointer"
            >
              Koleksi Kue
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(onOpenCustom)}
              className="text-left py-2.5 text-sm font-medium text-[#1A1715] border-b border-[#E5E3DF]/70 cursor-pointer"
            >
              Pesan Kue Custom
            </button>
            <a
              href="#cerita"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 text-sm font-medium text-[#1A1715] border-b border-[#E5E3DF]/70"
            >
              Tentang Kami
            </a>
            <button
              type="button"
              onClick={() => handleLinkClick(onOpenOrders)}
              className="text-left py-2.5 text-sm font-medium text-[#1A1715] cursor-pointer tabular-nums"
            >
              {ordersCount > 0 ? `Riwayat Pesanan (${ordersCount})` : 'Riwayat Pesanan'}
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
