import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FLAT_DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../data/products';
import type {
  CartItem,
  DeliveryMethod,
  PaymentMethod,
  SavedOrder,
} from '../types/bakery';
import {
  buildOrderSummaryText,
  formatRupiah,
  generateOrderId,
  getPaymentLabel,
  getTomorrowDateInput,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onOrderCreated: (order: SavedOrder) => void;
  onNotify: (message: string) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderCreated,
  onNotify,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowDateInput());
  const [deliverySlot, setDeliverySlot] = useState('10.00 – 13.00 WIB');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<SavedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      if (step === 'confirmed') {
        setStep('cart');
      }
      setErrors({});
      setCopied(false);
    }
  }, [isOpen, step]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const isFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    items.length === 0 || deliveryMethod === 'pickup' || isFreeDelivery
      ? 0
      : FLAT_DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const validateAndSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!customerName.trim()) {
      nextErrors.customerName = 'Nama lengkap wajib diisi.';
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 9) {
      nextErrors.customerPhone = 'Masukkan nomor WhatsApp yang valid.';
    }
    if (deliveryMethod === 'delivery') {
      if (address.trim().length < 8) {
        nextErrors.address = 'Mohon lengkapi alamat pengiriman.';
      }
      if (!postalCode.trim()) {
        nextErrors.postalCode = 'Kode pos wajib diisi.';
      }
    }
    if (!deliveryDate) {
      nextErrors.deliveryDate = 'Pilih tanggal pengiriman.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const newOrder: SavedOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      type: 'catalog',
      status: 'Menunggu Konfirmasi',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryMethod,
      deliveryDate,
      deliverySlot,
      address: deliveryMethod === 'delivery' ? address.trim() : undefined,
      postalCode: deliveryMethod === 'delivery' ? postalCode.trim() : undefined,
      paymentMethod,
      notes: notes.trim() || undefined,
      items: [...items],
      subtotal,
      deliveryFee,
      total,
    };

    onOrderCreated(newOrder);
    setConfirmedOrder(newOrder);
    setStep('confirmed');
    setErrors({});
    setCustomerName('');
    setCustomerPhone('');
    setAddress('');
    setPostalCode('');
    setNotes('');
  };

  const handleCopySummary = async () => {
    if (!confirmedOrder) return;
    const summary = buildOrderSummaryText(confirmedOrder);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      onNotify('Format pesanan disalin. Siap ditempel ke WhatsApp.');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      onNotify('Tidak dapat menyalin otomatis. Silakan blok teks ringkasan.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang belanja"
          onClick={onClose}
        >
          <motion.div
            key="cart-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg bg-[#FAFAFA] h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E5E3DF] flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                {step === 'checkout' && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setStep('cart')}
                    aria-label="Kembali ke keranjang"
                    className="w-9 h-9 -ml-2 inline-flex items-center justify-center rounded-md text-[#1A1715] hover:bg-[#F2F2F0] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </motion.button>
                )}
                <h2 className="font-display text-xl text-[#1A1715] truncate">
                  {step === 'cart' && 'Keranjang Belanja'}
                  {step === 'checkout' && 'Data Pengiriman'}
                  {step === 'confirmed' && 'Pesanan Diterima'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup keranjang"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#1A1715] hover:bg-[#F2F2F0] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <AnimatePresence mode="wait">
              {step === 'cart' && (
                <motion.div
                  key="step-cart"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 flex flex-col overflow-hidden"
                >
                  <div className="flex-1 overflow-y-auto px-6 py-5">
                    {items.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-16">
                        <ShoppingBag className="w-9 h-9 text-[#5C5550]/50 stroke-[1.5] mb-3" />
                        <p className="font-display text-lg text-[#1A1715]">
                          Keranjang masih kosong
                        </p>
                        <p className="mt-1.5 text-sm text-[#5C5550] max-w-xs">
                          Pilih kue tart, bolu lapis legit, atau hampers pastry favorit Anda dari koleksi.
                        </p>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={onClose}
                          className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer"
                        >
                          Lihat Koleksi
                        </motion.button>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="bg-[#F2F2F0] px-4 py-3 rounded-md text-xs text-[#1A1715]">
                          {isFreeDelivery ? (
                            <p className="font-medium text-[#2F4638]">
                              Pesanan Anda memenuhi syarat gratis ongkos kirim area Jakarta.
                            </p>
                          ) : (
                            <p>
                              Tambah{' '}
                              <span className="font-semibold tabular-nums">
                                {formatRupiah(remainingForFreeDelivery)}
                              </span>{' '}
                              lagi untuk mendapatkan gratis ongkos kirim Jakarta.
                            </p>
                          )}
                          <div className="mt-2 h-1 w-full bg-[#E5E3DF] overflow-hidden rounded-full">
                            <motion.div
                              className="h-full bg-[#4A2C2A] origin-left"
                              initial={false}
                              animate={{
                                scaleX: Math.min(1, subtotal / FREE_DELIVERY_THRESHOLD),
                              }}
                              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </div>
                        </div>

                        <ul className="divide-y divide-[#E5E3DF]">
                          <AnimatePresence initial={false}>
                            {items.map((item) => (
                              <motion.li
                                key={item.key}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: 24 }}
                                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                className="py-4 first:pt-0 flex gap-4"
                              >
                                <div className="w-20 h-20 bg-[#F2F2F0] rounded-sm overflow-hidden shrink-0">
                                  <SafeImage
                                    src={item.image}
                                    alt={item.productName}
                                    fallbackTitle={item.productName}
                                    className="w-full h-full object-cover"
                                  />
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <h3 className="text-sm font-semibold text-[#1A1715] leading-snug">
                                        {item.productName}
                                      </h3>
                                      <p className="text-xs text-[#5C5550] mt-0.5">
                                        {item.sizeLabel}
                                      </p>
                                      {item.greetingNote && (
                                        <p className="text-xs text-[#4A2C2A] mt-1">
                                          Ucapan: “{item.greetingNote}”
                                        </p>
                                      )}
                                    </div>

                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.88 }}
                                      onClick={() => onRemoveItem(item.key)}
                                      aria-label={`Hapus ${item.productName}`}
                                      className="p-1.5 text-[#5C5550] hover:text-[#1A1715] transition-colors cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </motion.button>
                                  </div>

                                  <div className="mt-3 flex items-center justify-between gap-3">
                                    <div className="inline-flex items-center border border-[#E5E3DF] bg-white rounded-md">
                                      <button
                                        type="button"
                                        aria-label="Kurangi jumlah"
                                        onClick={() => onUpdateQuantity(item.key, -1)}
                                        className="w-8 h-8 inline-flex items-center justify-center text-[#1A1715] hover:bg-[#F2F2F0] cursor-pointer"
                                      >
                                        <Minus className="w-3.5 h-3.5" />
                                      </button>
                                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                                        {item.quantity}
                                      </span>
                                      <button
                                        type="button"
                                        aria-label="Tambah jumlah"
                                        onClick={() => onUpdateQuantity(item.key, 1)}
                                        className="w-8 h-8 inline-flex items-center justify-center text-[#1A1715] hover:bg-[#F2F2F0] cursor-pointer"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <span className="text-sm font-semibold text-[#1A1715] tabular-nums">
                                      {formatRupiah(item.unitPrice * item.quantity)}
                                    </span>
                                  </div>
                                </div>
                              </motion.li>
                            ))}
                          </AnimatePresence>
                        </ul>
                      </div>
                    )}
                  </div>

                  {items.length > 0 && (
                    <div className="px-6 py-5 border-t border-[#E5E3DF] bg-white shrink-0 space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-[#5C5550]">Subtotal</span>
                        <span className="font-semibold text-[#1A1715] tabular-nums">
                          {formatRupiah(subtotal)}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C5550]">
                        Ongkos kirim dihitung di langkah berikutnya (Gratis di atas Rp 350.000 atau ambil di toko).
                      </p>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setStep('checkout')}
                        className="w-full min-h-[44px] py-2.5 px-5 text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer"
                      >
                        Lanjut ke Pembayaran
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}

              {step === 'checkout' && (
                <motion.form
                  key="step-checkout"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={validateAndSubmit}
                  className="flex-1 flex flex-col overflow-hidden"
                >
                  <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                    {/* Delivery toggle */}
                    <div>
                      <span className="block text-xs font-medium text-[#1A1715] mb-2">
                        Metode penerimaan
                      </span>
                      <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2F2F0] rounded-md">
                        {(['delivery', 'pickup'] as DeliveryMethod[]).map((method) => {
                          const active = deliveryMethod === method;
                          return (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setDeliveryMethod(method)}
                              className={`relative py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                                active
                                  ? 'text-[#1A1715]'
                                  : 'text-[#5C5550] hover:text-[#1A1715]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="delivery-method-pill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                  className="absolute inset-0 bg-white rounded-sm shadow-xs"
                                />
                              )}
                              <span className="relative z-10">
                                {method === 'delivery'
                                  ? 'Kurir Instant'
                                  : 'Ambil di Toko (Gratis)'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="chk-name" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                          Nama lengkap
                        </label>
                        <input
                          id="chk-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Siti Rahmawati"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                        />
                        {errors.customerName && (
                          <p className="mt-1 text-xs text-[#8C2D2D]">{errors.customerName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="chk-phone" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                          Nomor WhatsApp
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="0812 3456 7890"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none tabular-nums"
                        />
                        {errors.customerPhone && (
                          <p className="mt-1 text-xs text-[#8C2D2D]">{errors.customerPhone}</p>
                        )}
                      </div>
                    </div>

                    {deliveryMethod === 'delivery' ? (
                      <div className="space-y-4">
                        <div>
                          <label htmlFor="chk-address" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                            Alamat lengkap pengiriman (Jakarta)
                          </label>
                          <textarea
                            id="chk-address"
                            rows={2}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Jl. Senopati No. 12, Kebayoran Baru, patokan pagar hitam"
                            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none resize-none"
                          />
                          {errors.address && (
                            <p className="mt-1 text-xs text-[#8C2D2D]">{errors.address}</p>
                          )}
                        </div>
                        <div className="sm:w-1/2">
                          <label htmlFor="chk-postal" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                            Kode pos
                          </label>
                          <input
                            id="chk-postal"
                            type="text"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            placeholder="12190"
                            maxLength={6}
                            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none tabular-nums"
                          />
                          {errors.postalCode && (
                            <p className="mt-1 text-xs text-[#8C2D2D]">{errors.postalCode}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#F2F2F0] p-4 rounded-md text-xs text-[#5C5550] leading-relaxed">
                        <span className="block font-medium text-[#1A1715] mb-1">
                          Lokasi pengambilan
                        </span>
                        Rumah Kue Nirmala — Jl. Kemang Raya No. 48, Jakarta Selatan. Buka setiap hari pukul 08.00 – 20.00 WIB.
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="chk-date" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                          Tanggal {deliveryMethod === 'delivery' ? 'kirim' : 'ambil'}
                        </label>
                        <input
                          id="chk-date"
                          type="date"
                          value={deliveryDate}
                          min={getTomorrowDateInput()}
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none tabular-nums"
                        />
                        {errors.deliveryDate && (
                          <p className="mt-1 text-xs text-[#8C2D2D]">{errors.deliveryDate}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="chk-slot" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                          Sesi waktu
                        </label>
                        <select
                          id="chk-slot"
                          value={deliverySlot}
                          onChange={(e) => setDeliverySlot(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                        >
                          <option value="09.00 – 11.00 WIB">09.00 – 11.00 WIB</option>
                          <option value="10.00 – 13.00 WIB">10.00 – 13.00 WIB</option>
                          <option value="13.00 – 16.00 WIB">13.00 – 16.00 WIB</option>
                          <option value="16.00 – 19.00 WIB">16.00 – 19.00 WIB</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#1A1715] mb-2">
                        Metode pembayaran
                      </span>
                      <div className="space-y-2">
                        {(['qris', 'bca', 'cod'] as PaymentMethod[]).map((method) => {
                          const selected = paymentMethod === method;
                          return (
                            <label
                              key={method}
                              className={`flex items-center justify-between px-4 py-3 rounded-md border text-sm cursor-pointer transition-colors ${
                                selected
                                  ? 'border-[#4A2C2A] bg-[#F2F2F0] text-[#1A1715]'
                                  : 'border-[#E5E3DF] bg-white text-[#5C5550]'
                              }`}
                            >
                              <span className="font-medium text-[#1A1715]">
                                {getPaymentLabel(method)}
                              </span>
                              <input
                                type="radio"
                                name="paymentMethod"
                                value={method}
                                checked={selected}
                                onChange={() => setPaymentMethod(method)}
                                className="accent-[#4A2C2A]"
                              />
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="chk-notes" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                        Catatan tambahan (opsional)
                      </label>
                      <input
                        id="chk-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Contoh: Tambah lilin angka 28, titip ke resepsionis"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="px-6 py-5 border-t border-[#E5E3DF] bg-white shrink-0 space-y-2">
                    <div className="flex justify-between text-xs text-[#5C5550]">
                      <span>Subtotal ({items.reduce((acc, i) => acc + i.quantity, 0)} item)</span>
                      <span className="tabular-nums">{formatRupiah(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-[#5C5550]">
                      <span>Ongkos kirim</span>
                      <span className="tabular-nums">
                        {deliveryFee === 0 ? 'Gratis' : formatRupiah(deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-semibold text-[#1A1715] pt-2 border-t border-[#E5E3DF]">
                      <span>Total bayar</span>
                      <span className="tabular-nums">{formatRupiah(total)}</span>
                    </div>
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.98 }}
                      className="w-full mt-2 min-h-[44px] py-2.5 px-5 text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer"
                    >
                      Buat Pesanan
                    </motion.button>
                  </div>
                </motion.form>
              )}

              {step === 'confirmed' && confirmedOrder && (
                <motion.div
                  key="step-confirmed"
                  initial={{ opacity: 0, scale: 0.97, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5"
                >
                  <div className="pb-5 border-b border-[#E5E3DF]">
                    <p className="text-xs font-medium text-[#2F4638]">
                      Tercatat · Menunggu Konfirmasi
                    </p>
                    <h3 className="mt-1 font-display text-2xl text-[#1A1715] tabular-nums">
                      Pesanan #{confirmedOrder.id}
                    </h3>
                    <p className="mt-2 text-sm text-[#5C5550] leading-relaxed">
                      Terima kasih, {confirmedOrder.customerName}. Pesanan Anda telah tersimpan di riwayat pesanan perangkat ini. Salin ringkasan di bawah untuk konfirmasi cepat ke WhatsApp dapur kami.
                    </p>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#5C5550]">Metode</span>
                      <span className="font-medium text-[#1A1715]">
                        {confirmedOrder.deliveryMethod === 'delivery'
                          ? 'Kurir Instant Jakarta'
                          : 'Ambil di Toko Kemang'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C5550]">Jadwal</span>
                      <span className="font-medium text-[#1A1715] tabular-nums">
                        {confirmedOrder.deliveryDate} · {confirmedOrder.deliverySlot}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C5550]">Pembayaran</span>
                      <span className="font-medium text-[#1A1715]">
                        {getPaymentLabel(confirmedOrder.paymentMethod)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-[#E5E3DF] text-base font-semibold">
                      <span>Total Tagihan</span>
                      <span className="tabular-nums">{formatRupiah(confirmedOrder.total)}</span>
                    </div>
                  </div>

                  {confirmedOrder.paymentMethod === 'bca' && (
                    <div className="bg-[#F2F2F0] p-4 rounded-md text-xs text-[#5C5550] leading-relaxed">
                      <span className="block font-medium text-[#1A1715] mb-1">
                        Instruksi Transfer BCA
                      </span>
                      Nomor rekening akan dikirimkan oleh admin melalui WhatsApp setelah ketersediaan jadwal dapur dikonfirmasi.
                    </div>
                  )}

                  <div className="bg-[#F2F2F0] p-4 rounded-md">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#1A1715]">
                        Ringkasan untuk WhatsApp
                      </span>
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A2C2A] hover:underline cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Disalin' : 'Salin Teks'}</span>
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs text-[#5C5550] leading-relaxed max-h-44 overflow-y-auto">
                      {buildOrderSummaryText(confirmedOrder)}
                    </pre>
                  </div>

                  <div className="mt-auto pt-3 flex flex-col gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCopySummary}
                      className="w-full min-h-[44px] py-2.5 px-5 text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer"
                    >
                      {copied ? 'Ringkasan Berhasil Disalin' : 'Salin Format Pesanan WhatsApp'}
                    </motion.button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full min-h-[40px] py-2 px-4 text-sm font-medium text-[#1A1715] hover:bg-[#F2F2F0] rounded-md transition-colors cursor-pointer"
                    >
                      Kembali ke Beranda
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
