import { useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Check, Search, X } from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import {
  cancelOrderInFirestore,
  createOrderInFirestore,
  ensureUserProfile,
  loadCartFromFirestore,
  loadOrdersFromFirestore,
  saveCartToFirestore,
} from './lib/firestoreService';
import { CartDrawer } from './components/CartDrawer';
import { CustomCakeModal } from './components/CustomCakeModal';
import { Header } from './components/Header';
import { OrdersDrawer } from './components/OrdersDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SafeImage } from './components/SafeImage';
import { ScrubbedText } from './components/ScrubbedText';
import {
  ChevronMotionBand,
  DarkServiceIndex,
  MaskedWordmarkReveal,
} from './components/SignatureShowcase';
import {
  CATEGORIES,
  CRAFTSMANSHIP_PILLARS,
  HERO_CAKE_IMAGE,
  PRODUCTS,
  TESTIMONIALS,
} from './data/products';
import type {
  CakeCategory,
  CakeProduct,
  CartItem,
  ProductSize,
  SavedOrder,
} from './types/bakery';

const CART_STORAGE_KEY = 'nirmala_cart_v1';
const ORDERS_STORAGE_KEY = 'nirmala_orders_v1';
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

type SortOption = 'popular' | 'price-asc' | 'price-desc';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<SavedOrder[]>(() =>
    loadFromStorage<SavedOrder[]>(ORDERS_STORAGE_KEY, [])
  );
  const [showBanner, setShowBanner] = useState(true);
  const [activeCategory, setActiveCategory] = useState<CakeCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const [selectedProduct, setSelectedProduct] = useState<CakeProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const cartSyncTimerRef = useRef<number | null>(null);
  const hydratedCartUidRef = useRef<string | null>(null);
  const catalogRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], [0, 56]);
  const heroImageScale = useTransform(heroScroll, [0, 1], [1, 1.09]);
  const heroCopyY = useTransform(heroScroll, [0, 1], [0, -32]);
  const heroCopyOpacity = useTransform(heroScroll, [0, 0.75], [1, 0.25]);

  const { scrollYProgress: footerScroll } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const footerWordY = useTransform(footerScroll, [0, 1], [64, 0]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [orders]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        hydratedCartUidRef.current = null;
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    const uid = user.uid;

    const hydrate = async () => {
      try {
        await ensureUserProfile(user);
        const [remoteOrders, remoteCart] = await Promise.all([
          loadOrdersFromFirestore(uid),
          loadCartFromFirestore(uid),
        ]);
        if (cancelled) return;
        setOrders(remoteOrders);
        if (remoteCart && remoteCart.length > 0) {
          setCart(remoteCart);
        }
        hydratedCartUidRef.current = uid;
      } catch (err) {
        console.error('Sync gagal:', err);
      }
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !user || hydratedCartUidRef.current !== user.uid) return;
    if (cartSyncTimerRef.current !== null) {
      window.clearTimeout(cartSyncTimerRef.current);
    }
    cartSyncTimerRef.current = window.setTimeout(() => {
      void saveCartToFirestore(user.uid, cart).catch(() => {
        // Error already logged in structured handler
      });
    }, 1200);

    return () => {
      if (cartSyncTimerRef.current !== null) {
        window.clearTimeout(cartSyncTimerRef.current);
      }
    };
  }, [cart, authReady, user]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (cartSyncTimerRef.current !== null) {
        window.clearTimeout(cartSyncTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === 'Semua' || product.category === activeCategory;
      const matchesQuery =
        query === '' ||
        product.name.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    const getMinPrice = (p: CakeProduct) =>
      Math.min(...p.sizes.map((size) => size.price));

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return getMinPrice(a) - getMinPrice(b);
      if (sortBy === 'price-desc') return getMinPrice(b) - getMinPrice(a);
      return b.popularity - a.popularity;
    });
  }, [activeCategory, searchQuery, sortBy]);

  const handleAddToCart = (
    product: CakeProduct,
    size: ProductSize,
    quantity = 1,
    greetingNote = ''
  ) => {
    const normalizedNote = greetingNote.trim();
    const key = `${product.id}__${size.id}__${normalizedNote}`;

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.key === key);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          category: product.category,
          image: product.image,
          sizeId: size.id,
          sizeLabel: size.label,
          unitPrice: size.price,
          quantity,
          greetingNote: normalizedNote || undefined,
        },
      ];
    });

    showToast(`${product.name} (${size.label}) ditambahkan ke keranjang.`);
  };

  const handleQuickAdd = (product: CakeProduct) => {
    const defaultSize = product.sizes[0];
    if (defaultSize) {
      handleAddToCart(product, defaultSize, 1, '');
    }
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleCatalogOrderCreated = (order: SavedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast(`Pesanan #${order.id} berhasil dicatat.`);
    if (user) {
      void createOrderInFirestore(user.uid, order)
        .then((saved) => {
          setOrders((prev) =>
            prev.map((item) => (item.id === order.id ? saved : item))
          );
        })
        .catch(() => {
          showToast('Pesanan tersimpan lokal; sinkronisasi akun gagal.');
        });
    }
  };

  const handleCustomOrderCreated = (order: SavedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setOrdersOpen(true);
    showToast(`Permintaan kue custom #${order.id} tersimpan.`);
    if (user) {
      void createOrderInFirestore(user.uid, order)
        .then((saved) => {
          setOrders((prev) =>
            prev.map((item) => (item.id === order.id ? saved : item))
          );
        })
        .catch(() => {
          showToast('Permintaan tersimpan lokal; sinkronisasi akun gagal.');
        });
    }
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: 'Dibatalkan' } : order
      )
    );
    showToast(`Pesanan #${orderId} dibatalkan.`);
    if (user) {
      void cancelOrderInFirestore(orderId).catch(() => {
        showToast('Gagal memperbarui pembatalan di server.');
      });
    }
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil masuk. Pesanan disinkronkan.');
    } catch {
      showToast('Gagal masuk dengan Google.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      showToast('Berhasil keluar dari akun.');
    } finally {
      setAuthBusy(false);
    }
  };

  const scrollToCategory = (category: CakeCategory) => {
    setActiveCategory(category);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToCatalog = (filterBirthday?: boolean) => {
    scrollToCategory(filterBirthday ? 'Kue Tart' : 'Semua');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#1A1715]">
        <Header
          cartCount={cartCount}
          ordersCount={orders.length}
          showBanner={showBanner}
          onDismissBanner={() => setShowBanner(false)}
          onOpenCart={() => setCartOpen(true)}
          onOpenOrders={() => setOrdersOpen(true)}
          onOpenCustom={() => setCustomModalOpen(true)}
          onNavigateCatalog={scrollToCatalog}
        />

        <main className="flex-1">
          {/* Section 1: Centered Cinematic Editorial Hero */}
          <section
            id="beranda"
            ref={heroRef}
            className="relative overflow-hidden bg-[#ECEAE6] pt-12 md:pt-16"
          >
            <motion.div
              style={{ y: heroCopyY, opacity: heroCopyOpacity }}
              className="max-w-4xl mx-auto px-5 md:px-8 text-center relative z-10 will-change-transform"
            >
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="text-xs font-medium tracking-[0.03em] text-[#5C5550]"
              >
                Patisserie Artisan · Kemang, Jakarta Selatan
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.06, ease: EASE_OUT_EXPO }}
                className="mt-4 font-display text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[1.04] tracking-[-0.025em] font-normal text-[#1A1715] text-balance"
              >
                Kue Segar yang Menggerakkan Momen Anda
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT_EXPO }}
                className="mt-5 text-[15px] md:text-base text-[#5C5550] leading-relaxed max-w-xl mx-auto"
              >
                Dipanggang setiap pukul 04.30 WIB dengan mentega tawar asli, cokelat hitam Sulawesi, dan rasa manis yang tenang.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22, ease: EASE_OUT_EXPO }}
                className="mt-7 flex flex-wrap items-center justify-center gap-4"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => scrollToCategory('Semua')}
                  className="group inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1A1715] hover:bg-[#4A2C2A] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Jelajahi Koleksi</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCustomModalOpen(true)}
                  className="px-4 py-2 min-h-[44px] text-sm font-medium text-[#1A1715] underline underline-offset-4 hover:text-[#4A2C2A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Pesan Kue Custom
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Full-width Hero Cake Showcase with Continuous Scroll Parallax */}
            <div className="max-w-6xl mx-auto px-5 md:px-8 mt-10 md:mt-12">
              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.72, delay: 0.16, ease: EASE_OUT_EXPO }}
                className="relative aspect-[16/9] max-h-[520px] w-full overflow-hidden rounded-t-sm bg-[#E2DFDA]"
              >
                <motion.div
                  style={{ y: heroImageY, scale: heroImageScale }}
                  className="w-full h-full will-change-transform"
                >
                  <SafeImage
                    src={HERO_CAKE_IMAGE}
                    alt="Torte cokelat hitam lapis krim hazelnut dengan kacang panggang dan buah ara segar"
                    fallbackTitle="Rumah Kue Nirmala"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </motion.div>
            </div>

            {/* Clean 4-column factual strip */}
            <div className="bg-[#FAFAFA] border-y border-[#E5E3DF]">
              <div className="max-w-7xl mx-auto px-5 md:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                <div>
                  <p className="font-semibold text-[#1A1715]">Panggang Harian</p>
                  <p className="mt-1 text-xs text-[#5C5550] leading-relaxed">
                    Keluar oven pukul 04.30 WIB setiap hari
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#1A1715]">Bahan Pilihan</p>
                  <p className="mt-1 text-xs text-[#5C5550] leading-relaxed">
                    Mentega tawar asli & kakao lokal Sulawesi
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#1A1715]">Kurir Berpendingin</p>
                  <p className="mt-1 text-xs text-[#5C5550] leading-relaxed">
                    Dikirim utuh dengan ice pack area Jakarta
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#1A1715]">Kartu Ucapan Gratis</p>
                  <p className="mt-1 text-xs text-[#5C5550] leading-relaxed">
                    Cetak pesan personal di setiap kotak pesanan
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Monumental Scroll-Pinned Photographic Wordmark Reveal */}
          <MaskedWordmarkReveal imageSrc={HERO_CAKE_IMAGE} />

          {/* Section 3: Scrubbed Headline + Interlocking Chevron Motion Showcase */}
          <ChevronMotionBand />

          {/* Section 4: Featured Collection Grid (Full Interactive Storefront) */}
          <section
            id="koleksi"
            ref={catalogRef}
            className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-24 border-t border-[#E5E3DF] scroll-mt-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-6"
            >
              <div>
                <h2 className="font-display text-3xl md:text-4xl font-normal text-[#1A1715] tracking-tight">
                  Koleksi Kue Pilihan
                </h2>
                <p className="mt-2 text-sm text-[#5C5550] max-w-xl">
                  Pilih ukuran loyang dan tambahkan catatan ucapan langsung dari setiap halaman produk.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:flex-initial sm:w-56">
                  <Search className="w-4 h-4 text-[#5C5550] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama kue..."
                    aria-label="Cari kue"
                    className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm bg-white border border-[#E5E3DF] rounded-md text-[#1A1715] placeholder:text-[#5C5550]/65 focus:border-[#4A2C2A] focus:outline-none transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Hapus pencarian"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#5C5550] hover:text-[#1A1715] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Urutkan produk"
                  className="px-3.5 py-2 min-h-[40px] text-sm bg-white border border-[#E5E3DF] rounded-md text-[#1A1715] focus:border-[#4A2C2A] focus:outline-none cursor-pointer transition-colors"
                >
                  <option value="popular">Paling Populer</option>
                  <option value="price-asc">Harga Terendah</option>
                  <option value="price-desc">Harga Tertinggi</option>
                </select>
              </div>
            </motion.div>

            {/* Interactive category filter bar with sliding indicator */}
            <div className="mt-6 flex items-center gap-1 p-1 bg-[#F2F2F0] rounded-md w-fit max-w-full overflow-x-auto">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`relative px-4 py-2 min-h-[36px] text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-[#1A1715]'
                        : 'text-[#5C5550] hover:text-[#1A1715]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-category-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 bg-white rounded-sm shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            {filteredProducts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-12 py-16 text-center bg-[#F2F2F0] rounded-sm px-6"
              >
                <p className="font-display text-xl text-[#1A1715]">
                  Kue tidak ditemukan
                </p>
                <p className="mt-2 text-sm text-[#5C5550]">
                  Coba gunakan kata kunci lain atau tampilkan semua kategori kue.
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setActiveCategory('Semua');
                    setSearchQuery('');
                  }}
                  className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer"
                >
                  Tampilkan Semua Kue
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                layout
                className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={idx}
                      onSelect={(item) => setSelectedProduct(item)}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

          {/* Section 5: Dark Typographic Service Index (Tart / Bolu / Hampers / Custom) */}
          <DarkServiceIndex
            onSelectCategory={scrollToCategory}
            onOpenCustom={() => setCustomModalOpen(true)}
          />

          {/* Section 6: Craftsmanship Story & Scrubbed Testimonials */}
          <section
            id="cerita"
            className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-[#5C5550]">
                  Tentang Dapur Kami
                </p>
                <ScrubbedText
                  as="h2"
                  text="Dibuat perlahan dalam jumlah terbatas agar setiap potongan tetap jujur rasanya."
                  className="mt-3 font-display text-3xl md:text-4xl font-normal text-[#1A1715] leading-tight text-balance"
                />
                <p className="mt-5 text-[15px] text-[#5C5550] leading-relaxed max-w-[60ch]">
                  Rumah Kue Nirmala dimulai dari dapur keluarga di Jakarta Selatan pada 2019. Kami percaya kue yang baik tidak membutuhkan dekorasi berlebihan—cukup teknik pemanggangan yang tepat, bahan baku asli, dan ketelitian pada setiap lapisan.
                </p>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
                  {CRAFTSMANSHIP_PILLARS.map((pillar, idx) => (
                    <motion.div
                      key={pillar.number}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.44,
                        delay: idx * 0.06,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="pt-5 border-t border-[#E5E3DF]"
                    >
                      <h3 className="text-base font-semibold text-[#1A1715]">
                        {pillar.number} {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#5C5550] leading-relaxed">
                        {pillar.description}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-10">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  className="bg-[#F2F2F0] p-7 md:p-8 rounded-sm"
                >
                  <h3 className="font-display text-2xl font-normal text-[#1A1715]">
                    Merencanakan acara spesial?
                  </h3>
                  <p className="mt-2.5 text-sm text-[#5C5550] leading-relaxed">
                    Kami menerima pesanan kue ulang tahun bertingkat, kue lamaran, dan paket hampers kantor dengan penyesuaian rasa serta kartu ucapan khusus.
                  </p>
                  <div className="mt-5 text-xs text-[#5C5550] space-y-1">
                    <p>Minimal pemesanan kue custom: H-2 sebelum acara</p>
                    <p>Pilihan ukuran: 16 cm hingga 2 tingkat (30+ potong)</p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setCustomModalOpen(true)}
                    className="group mt-6 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer"
                  >
                    <span>Mulai Pesan Custom</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </motion.button>
                </motion.div>

                <div className="space-y-7 pt-2">
                  {TESTIMONIALS.map((item) => (
                    <div
                      key={item.name}
                      className="pt-6 border-t border-[#E5E3DF]"
                    >
                      <ScrubbedText
                        as="blockquote"
                        text={`“${item.quote}”`}
                        className="text-sm text-[#1A1715] leading-relaxed"
                      />
                      <p className="mt-3 text-xs text-[#5C5550]">
                        <span className="font-semibold text-[#1A1715]">{item.name}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.role}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Section 7: Dark Footer with Monumental Cropped Wordmark */}
        <footer ref={footerRef} className="bg-[#12100E] text-[#F5F3EF] overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 md:px-8 pt-16 pb-10 grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <span className="font-display text-2xl font-semibold tracking-tight">
                Rumah Kue Nirmala
              </span>
              <p className="mt-3 text-sm text-[#C4BEB8] leading-relaxed max-w-sm">
                Toko kue artisan di Jakarta Selatan yang mengutamakan mentega asli, rasa manis seimbang, dan pengantaran rapi setiap hari.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm text-[#C4BEB8]">
              <p className="font-semibold text-[#F5F3EF] mb-3">Dapur & Pengambilan</p>
              <p>Jl. Kemang Raya No. 48, Jakarta Selatan 12730</p>
              <p>Setiap hari, 08.00 – 20.00 WIB</p>
              <p className="pt-1 tabular-nums">+62 812-8800-4410 · halo@nirmalakue.id</p>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm text-[#C4BEB8] flex flex-col items-start">
              <p className="font-semibold text-[#F5F3EF] mb-1">Navigasi</p>
              <button
                type="button"
                onClick={() => scrollToCategory('Semua')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Koleksi Kue
              </button>
              <button
                type="button"
                onClick={() => setCustomModalOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Pesan Kue Custom
              </button>
              <button
                type="button"
                onClick={() => setOrdersOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Riwayat Pesanan
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Keranjang Belanja
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-5 md:px-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#C4BEB8]">
            <span>© 2026 Rumah Kue Nirmala. Seluruh hak cipta dilindungi.</span>
            <span>Gratis ongkos kirim Jakarta min. Rp 350.000</span>
          </div>

          {/* Monumental photographic masked footer wordmark rising on scroll */}
          <div aria-hidden="true" className="pt-4 overflow-hidden select-none">
            <motion.div
              style={{ y: footerWordY }}
              className="will-change-transform text-center -mb-[3vw]"
            >
              <span
                style={{
                  backgroundImage: `url(${HERO_CAKE_IMAGE})`,
                  backgroundSize: 'cover',
                  backgroundPosition: '50% 45%',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
                className="block font-sans font-extrabold tracking-[-0.045em] leading-[0.82] text-[clamp(4.8rem,20vw,18rem)] opacity-90"
              >
                NIRMALA
              </span>
            </motion.div>
          </div>
        </footer>

        {/* Interactive Modals & Drawers */}
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onOrderCreated={handleCatalogOrderCreated}
          onNotify={showToast}
        />

        <CustomCakeModal
          isOpen={customModalOpen}
          onClose={() => setCustomModalOpen(false)}
          onOrderCreated={handleCustomOrderCreated}
        />

        <OrdersDrawer
          isOpen={ordersOpen}
          orders={orders}
          user={user}
          authBusy={authBusy}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onCancelOrder={handleCancelOrder}
          onClose={() => setOrdersOpen(false)}
          onNotify={showToast}
        />

        {/* Animated toast feedback */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              className="fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 bg-[#1A1715] text-[#F5F3EF] text-sm rounded-md shadow-lg inline-flex items-center gap-2.5"
            >
              <Check className="w-4 h-4 text-[#C6E0CE] shrink-0" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
