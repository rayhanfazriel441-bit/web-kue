import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { SavedOrder } from '../types/bakery';
import {
  formatRupiah,
  generateOrderId,
  getTomorrowDateInput,
} from '../utils/format';

interface CustomCakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated: (order: SavedOrder) => void;
}

const SIZE_OPTIONS = [
  { id: '16cm', label: '16 cm (6–8 potong)', basePrice: 340000 },
  { id: '20cm', label: '20 cm (10–14 potong)', basePrice: 485000 },
  { id: '24cm', label: '24 cm (18–22 potong)', basePrice: 640000 },
  { id: '2tier', label: '2 Tingkat (30+ potong)', basePrice: 1250000 },
];

const FLAVOR_OPTIONS = [
  'Cokelat Hitam Sulawesi',
  'Vanila Madagaskar',
  'Matcha Uji Jepang',
  'Kopi Espresso & Hazelnut',
  'Lemon & Almond',
];

const FILLING_OPTIONS = [
  'Ganache Cokelat & Hazelnut',
  'Krim Chantilly & Stroberi Segar',
  'Krim Keju Mascarpone',
  'Salted Caramel & Remahan Biskuit',
];

export function CustomCakeModal({
  isOpen,
  onClose,
  onOrderCreated,
}: CustomCakeModalProps) {
  const [occasion, setOccasion] = useState('Ulang Tahun');
  const [sizeId, setSizeId] = useState('20cm');
  const [flavor, setFlavor] = useState(FLAVOR_OPTIONS[0]);
  const [filling, setFilling] = useState(FILLING_OPTIONS[0]);
  const [inscription, setInscription] = useState('');
  const [eventDate, setEventDate] = useState(getTomorrowDateInput());
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const selectedSize =
    SIZE_OPTIONS.find((item) => item.id === sizeId) ?? SIZE_OPTIONS[1];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 9) {
      setError('Mohon isi nama lengkap dan nomor WhatsApp yang valid.');
      return;
    }

    const customOrder: SavedOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      type: 'custom',
      status: 'Menunggu Konfirmasi',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryMethod: 'delivery',
      deliveryDate: eventDate,
      deliverySlot: 'Akan dikonfirmasi',
      paymentMethod: 'bca',
      notes: notes.trim() || undefined,
      items: [],
      subtotal: selectedSize.basePrice,
      deliveryFee: 0,
      total: selectedSize.basePrice,
      customSummary: {
        occasion,
        size: selectedSize.label,
        flavor,
        filling,
        inscription: inscription.trim(),
      },
    };

    onOrderCreated(customOrder);
    setError('');
    setInscription('');
    setNotes('');
    setCustomerName('');
    setCustomerPhone('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="custom-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-0 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-cake-title"
          onClick={onClose}
        >
          <motion.div
            key="custom-modal-sheet"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl bg-[#FAFAFA] sm:rounded-md shadow-xl overflow-hidden max-h-full sm:max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-[#E5E3DF] flex items-center justify-between gap-4 shrink-0">
              <div>
                <h2
                  id="custom-cake-title"
                  className="font-display text-2xl text-[#1A1715]"
                >
                  Pesan Kue Custom
                </h2>
                <p className="text-xs text-[#5C5550] mt-0.5">
                  Rancang rasa, ukuran, dan tulisan untuk perayaan Anda. Pemesanan minimal H-2.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup formulir kue custom"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#1A1715] hover:bg-[#F2F2F0] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="custom-occasion" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                    Jenis acara
                  </label>
                  <select
                    id="custom-occasion"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                  >
                    <option value="Ulang Tahun">Ulang Tahun</option>
                    <option value="Hari Jadi / Anniversary">Hari Jadi / Anniversary</option>
                    <option value="Pertunangan / Lamaran">Pertunangan / Lamaran</option>
                    <option value="Acara Kantor">Acara Kantor</option>
                    <option value="Syukuran Keluarga">Syukuran Keluarga</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="custom-date" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                    Tanggal acara
                  </label>
                  <input
                    id="custom-date"
                    type="date"
                    min={getTomorrowDateInput()}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#1A1715] mb-2">
                  Ukuran & estimasi porsi
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SIZE_OPTIONS.map((option) => {
                    const selected = option.id === sizeId;
                    return (
                      <motion.button
                        key={option.id}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSizeId(option.id)}
                        className={`px-3.5 py-2.5 text-left rounded-md border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#4A2C2A] bg-[#F2F2F0]'
                            : 'border-[#E5E3DF] bg-white hover:border-[#1A1715]/40'
                        }`}
                      >
                        <span className="block text-sm font-medium text-[#1A1715]">
                          {option.label}
                        </span>
                        <span className="block text-xs text-[#5C5550] tabular-nums mt-0.5">
                          Mulai {formatRupiah(option.basePrice)}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="custom-flavor" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                    Pilihan rasa bolu
                  </label>
                  <select
                    id="custom-flavor"
                    value={flavor}
                    onChange={(e) => setFlavor(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                  >
                    {FLAVOR_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="custom-filling" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                    Isian & krim
                  </label>
                  <select
                    id="custom-filling"
                    value={filling}
                    onChange={(e) => setFilling(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                  >
                    {FILLING_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="custom-inscription" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                  Tulisan di atas kue (opsional)
                </label>
                <input
                  id="custom-inscription"
                  type="text"
                  maxLength={60}
                  value={inscription}
                  onChange={(e) => setInscription(e.target.value)}
                  placeholder="Contoh: Happy 30th Birthday, Dimas"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E5E3DF]">
                <div>
                  <label htmlFor="custom-name" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                    Nama Anda
                  </label>
                  <input
                    id="custom-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="custom-phone" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                    Nomor WhatsApp
                  </label>
                  <input
                    id="custom-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0812 3456 7890"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="custom-notes" className="block text-xs font-medium text-[#1A1715] mb-1.5">
                  Catatan tema warna atau alergi (opsional)
                </label>
                <textarea
                  id="custom-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Warna krim gading minimalis, tanpa kacang, tambah hiasan buah segar"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E3DF] rounded-md focus:border-[#4A2C2A] focus:outline-none resize-none"
                />
              </div>

              {error && <p className="text-xs text-[#8C2D2D]">{error}</p>}

              <div className="pt-4 border-t border-[#E5E3DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="block text-xs text-[#5C5550]">Estimasi harga awal</span>
                  <motion.span
                    key={selectedSize.id}
                    initial={{ opacity: 0.35, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="inline-block text-lg font-semibold text-[#1A1715] tabular-nums"
                  >
                    {formatRupiah(selectedSize.basePrice)}
                  </motion.span>
                </div>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  className="min-h-[44px] px-6 py-2.5 text-sm font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer"
                >
                  Simpan Permintaan Custom
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
