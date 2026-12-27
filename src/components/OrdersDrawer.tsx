import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, LogIn, LogOut, ReceiptText, X } from 'lucide-react';
import type { SavedOrder } from '../types/bakery';
import {
  buildOrderSummaryText,
  formatOrderDate,
  formatRupiah,
  getPaymentLabel,
} from '../utils/format';

interface OrdersDrawerProps {
  isOpen: boolean;
  orders: SavedOrder[];
  user: User | null;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onCancelOrder: (orderId: string) => void;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function OrdersDrawer({
  isOpen,
  orders,
  user,
  authBusy,
  onSignIn,
  onSignOut,
  onCancelOrder,
  onClose,
  onNotify,
}: OrdersDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopy = async (order: SavedOrder) => {
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText(order));
      setCopiedId(order.id);
      onNotify(`Ringkasan pesanan #${order.id} berhasil disalin.`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onNotify('Tidak dapat menyalin teks otomatis.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="orders-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat pesanan"
          onClick={onClose}
        >
          <motion.div
            key="orders-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg bg-[#FAFAFA] h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5E3DF] flex items-center justify-between gap-4 shrink-0">
              <h2 className="font-display text-xl text-[#1A1715]">
                Riwayat Pesanan
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup riwayat pesanan"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#1A1715] hover:bg-[#F2F2F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Account sync bar */}
            <div className="px-6 py-3.5 bg-[#F2F2F0] border-b border-[#E5E3DF] flex items-center justify-between gap-3 shrink-0">
              {user ? (
                <>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#1A1715] truncate">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-[11px] text-[#5C5550] truncate">
                      Tersinkron ke akun Anda
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1A1715] bg-white border border-[#E5E3DF] hover:bg-[#FAFAFA] rounded-md transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar</span>
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs text-[#5C5550] leading-snug">
                    Masuk dengan Google untuk menyimpan riwayat pesanan di semua perangkat.
                  </p>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignIn}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#4A2C2A] hover:bg-[#361F1E] rounded-md transition-colors cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Masuk</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {orders.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <ReceiptText className="w-9 h-9 text-[#5C5550]/50 stroke-[1.5] mb-3" />
                  <p className="font-display text-lg text-[#1A1715]">
                    Belum ada pesanan
                  </p>
                  <p className="mt-1.5 text-sm text-[#5C5550] max-w-xs">
                    Pesanan kue maupun permintaan kue custom yang Anda buat akan tampil rapi di sini.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#E5E3DF]">
                  {orders.map((order, idx) => (
                    <motion.article
                      key={order.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: Math.min(idx * 0.05, 0.25),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="py-5 first:pt-0 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#5C5550]">
                            <span
                              className={`font-medium ${
                                order.status === 'Dibatalkan'
                                  ? 'text-[#8C2D2D]'
                                  : 'text-[#2F4638]'
                              }`}
                            >
                              {order.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{order.type === 'custom' ? 'Kue Custom' : 'Katalog'}</span>
                          </div>
                          <h3 className="mt-1 font-display text-lg text-[#1A1715] tabular-nums">
                            #{order.id}
                          </h3>
                          <p className="text-xs text-[#5C5550] tabular-nums">
                            {formatOrderDate(order.createdAt)}
                          </p>
                        </div>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => handleCopy(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1A1715] bg-[#F2F2F0] hover:bg-[#E5E3DF] rounded-md transition-colors cursor-pointer shrink-0"
                        >
                          {copiedId === order.id ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === order.id ? 'Disalin' : 'Salin'}</span>
                        </motion.button>
                      </div>

                      {order.type === 'custom' && order.customSummary ? (
                        <div className="bg-[#F2F2F0] p-3.5 rounded-md text-xs text-[#5C5550] space-y-1">
                          <p className="text-[#1A1715] font-medium">
                            {order.customSummary.occasion} · {order.customSummary.size}
                          </p>
                          <p>Bolu: {order.customSummary.flavor}</p>
                          <p>Isian: {order.customSummary.filling}</p>
                          {order.customSummary.inscription && (
                            <p>Tulisan: “{order.customSummary.inscription}”</p>
                          )}
                        </div>
                      ) : (
                        <ul className="space-y-1.5 text-xs text-[#5C5550]">
                          {order.items.map((item) => (
                            <li key={item.key} className="flex justify-between gap-3">
                              <span className="truncate">
                                {item.quantity}x {item.productName} ({item.sizeLabel})
                              </span>
                              <span className="tabular-nums shrink-0 text-[#1A1715]">
                                {formatRupiah(item.unitPrice * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="pt-2 border-t border-[#E5E3DF]/70 flex items-center justify-between text-xs gap-2">
                        <span className="text-[#5C5550] truncate">
                          {order.deliveryDate} · {getPaymentLabel(order.paymentMethod)}
                        </span>
                        <span className="text-sm font-semibold text-[#1A1715] tabular-nums shrink-0">
                          {formatRupiah(order.total)}
                        </span>
                      </div>

                      {order.status === 'Menunggu Konfirmasi' && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => onCancelOrder(order.id)}
                            className="text-xs font-medium text-[#8C2D2D] hover:underline cursor-pointer"
                          >
                            Batalkan Pesanan
                          </button>
                        </div>
                      )}
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
