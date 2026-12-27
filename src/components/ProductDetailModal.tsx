import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import type { CakeProduct, ProductSize } from '../types/bakery';
import { formatRupiah } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: CakeProduct | null;
  onClose: () => void;
  onAddToCart: (
    product: CakeProduct,
    size: ProductSize,
    quantity: number,
    greetingNote: string
  ) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [greetingNote, setGreetingNote] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSizeId(product.sizes[0]?.id ?? '');
      setQuantity(1);
      setGreetingNote('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  const activeSize = product
    ? product.sizes.find((size) => size.id === selectedSizeId) ?? product.sizes[0]
    : null;
  const lineTotal = activeSize ? activeSize.price * quantity : 0;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!product || !activeSize) return;
    onAddToCart(product, activeSize, quantity, greetingNote.trim());
    onClose();
  };

  return (
    <AnimatePresence>
      {product && activeSize && (
        <motion.div
          key="product-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-0 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="product-modal-sheet"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl bg-[#FAFAFA] sm:rounded-md overflow-hidden shadow-xl max-h-full sm:max-h-[90vh] flex flex-col lg:grid lg:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail produk"
              className="absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#FAFAFA]/90 text-[#1A1715] hover:bg-[#F2F2F0] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left: Product Visual */}
            <div className="lg:col-span-6 bg-[#F2F2F0] flex flex-col justify-between overflow-hidden">
              <motion.div
                initial={{ scale: 1.05 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="aspect-[4/3] lg:aspect-auto lg:h-full w-full overflow-hidden"
              >
                <SafeImage
                  src={product.image}
                  alt={product.imageAlt}
                  fallbackTitle={product.name}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>

            {/* Right: Contiguous Purchase Module */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-6 p-6 md:p-8 overflow-y-auto flex flex-col gap-5"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#5C5550]">
                  <span>{product.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{product.availability}</span>
                </div>
                <h2
                  id="product-modal-title"
                  className="mt-2 font-display text-2xl md:text-3xl font-normal text-[#1A1715] leading-tight pr-8"
                >
                  {product.name}
                </h2>
                <motion.p
                  key={activeSize.id}
                  initial={{ opacity: 0.35, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2 text-xl font-semibold text-[#1A1715] tabular-nums"
                >
                  {formatRupiah(activeSize.price)}
                </motion.p>
                <p className="mt-3 text-sm text-[#5C5550] leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E3DF]">
                <label className="block text-xs font-medium text-[#1A1715] mb-2.5">
                  Pilih ukuran loyang
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = size.id === activeSize.id;
                    return (
                      <motion.button
                        key={size.id}
                        type="button"
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setSelectedSizeId(size.id)}
                        className={`flex items-center justify-between px-4 py-2.5 min-h-[44px] text-left rounded-md border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#4A2C2A] bg-[#F2F2F0] text-[#1A1715]'
                            : 'border-[#E5E3DF] bg-white text-[#5C5550] hover:border-[#1A1715]/40'
                        }`}
                      >
                        <span className="text-sm font-medium text-[#1A1715]">
                          {size.label}{' '}
                          <span className="font-normal text-[#5C5550]">
                            ({size.servingInfo})
                          </span>
                        </span>
                        <span className="text-sm font-semibold text-[#1A1715] tabular-nums shrink-0 ml-3">
                          {formatRupiah(size.price)}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="greeting-note"
                  className="block text-xs font-medium text-[#1A1715] mb-1.5"
                >
                  Tulisan kartu ucapan / cokelat (opsional)
                </label>
                <input
                  id="greeting-note"
                  type="text"
                  maxLength={80}
                  value={greetingNote}
                  onChange={(e) => setGreetingNote(e.target.value)}
                  placeholder="Contoh: Selamat Ulang Tahun, Ibu"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md text-[#1A1715] placeholder:text-[#5C5550]/60 focus:border-[#4A2C2A] focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-[#E5E3DF] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#5C5550]">
                <div>
                  <span className="block font-medium text-[#1A1715] mb-1">Bahan utama</span>
                  <p className="leading-relaxed">{product.ingredients.join(', ')}.</p>
                </div>
                <div>
                  <span className="block font-medium text-[#1A1715] mb-1">Penyimpanan</span>
                  <p className="leading-relaxed">{product.storageNote}</p>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-[#E5E3DF] flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E5E3DF] bg-white rounded-md shrink-0">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-11 inline-flex items-center justify-center text-[#1A1715] hover:bg-[#F2F2F0] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-9 text-center text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah jumlah"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-10 h-11 inline-flex items-center justify-center text-[#1A1715] hover:bg-[#F2F2F0] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  className="flex-1 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer tabular-nums"
                >
                  Tambah ke Keranjang · {formatRupiah(lineTotal)}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
