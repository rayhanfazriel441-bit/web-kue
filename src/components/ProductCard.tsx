import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import type { CakeProduct } from '../types/bakery';
import { formatRupiah } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: CakeProduct;
  index: number;
  onSelect: (product: CakeProduct) => void;
  onQuickAdd: (product: CakeProduct) => void;
}

export function ProductCard({
  product,
  index,
  onSelect,
  onQuickAdd,
}: ProductCardProps) {
  const lowestPrice = Math.min(...product.sizes.map((size) => size.price));
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleQuickAddClick = () => {
    onQuickAdd(product);
    setJustAdded(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{ y: -4 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.16, 1, 0.3, 1],
        layout: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
      }}
      className="group flex flex-col h-full"
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2F2F0] rounded-sm text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2C2A]"
      >
        <SafeImage
          src={product.image}
          alt={product.imageAlt}
          fallbackTitle={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
        />
      </button>

      <div className="pt-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-[#5C5550]">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.availability}</span>
          {product.tag && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#4A2C2A] font-medium">{product.tag}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1.5 text-left cursor-pointer group-hover:underline underline-offset-4"
        >
          <h3 className="font-display text-xl font-normal text-[#1A1715] leading-snug">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-[#5C5550] leading-relaxed line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-b border-[#E5E3DF] pb-4">
          <div className="min-w-0">
            <span className="block text-xs text-[#5C5550]">Mulai dari</span>
            <span className="text-[15px] font-semibold text-[#1A1715] tabular-nums">
              {formatRupiah(lowestPrice)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(product)}
              className="px-3 py-2 min-h-[40px] text-xs font-medium text-[#1A1715] hover:bg-[#F2F2F0] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              Detail
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={handleQuickAddClick}
              aria-label={`Tambah ${product.name} ke keranjang`}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-white rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                justAdded
                  ? 'bg-[#2F4638]'
                  : 'bg-[#4A2C2A] hover:bg-[#361F1E]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Ditambah</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
