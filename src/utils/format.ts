import type { SavedOrder } from '../types/bakery';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getTomorrowDateInput(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

export function generateOrderId(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `NRM-${randomSuffix}`;
}

export function getPaymentLabel(method: SavedOrder['paymentMethod']): string {
  switch (method) {
    case 'bca':
      return 'Transfer Bank BCA';
    case 'qris':
      return 'QRIS';
    case 'cod':
      return 'Bayar di Tempat (COD)';
  }
}

export function buildOrderSummaryText(order: SavedOrder): string {
  const lines: string[] = [
    `Halo Rumah Kue Nirmala, saya ingin mengonfirmasi pesanan *#${order.id}*:`,
    '',
    `Nama: ${order.customerName}`,
    `No. HP/WA: ${order.customerPhone}`,
    `Pengiriman: ${order.deliveryMethod === 'delivery' ? 'Kurir Instant Jakarta' : 'Ambil di Toko (Kemang)'}`,
    `Tanggal & Sesi: ${order.deliveryDate} (${order.deliverySlot})`,
  ];

  if (order.deliveryMethod === 'delivery' && order.address) {
    lines.push(`Alamat: ${order.address}${order.postalCode ? ` (${order.postalCode})` : ''}`);
  }

  lines.push('');

  if (order.type === 'custom' && order.customSummary) {
    lines.push('Detail Kue Custom:');
    lines.push(`- Acara: ${order.customSummary.occasion}`);
    lines.push(`- Ukuran: ${order.customSummary.size}`);
    lines.push(`- Rasa Bolu: ${order.customSummary.flavor}`);
    lines.push(`- Isian/Krim: ${order.customSummary.filling}`);
    if (order.customSummary.inscription) {
      lines.push(`- Tulisan Kue: "${order.customSummary.inscription}"`);
    }
    lines.push(`- Estimasi Biaya: ${formatRupiah(order.total)}`);
  } else {
    lines.push('Daftar Pesanan:');
    order.items.forEach((item) => {
      const noteText = item.greetingNote ? ` | Ucapan: "${item.greetingNote}"` : '';
      lines.push(
        `- ${item.quantity}x ${item.productName} (${item.sizeLabel}) — ${formatRupiah(item.unitPrice * item.quantity)}${noteText}`
      );
    });
    lines.push('');
    lines.push(`Subtotal: ${formatRupiah(order.subtotal)}`);
    lines.push(`Ongkos Kirim: ${order.deliveryFee === 0 ? 'Gratis' : formatRupiah(order.deliveryFee)}`);
    lines.push(`Total: ${formatRupiah(order.total)}`);
  }

  lines.push(`Pembayaran: ${getPaymentLabel(order.paymentMethod)}`);
  if (order.notes) {
    lines.push(`Catatan: ${order.notes}`);
  }

  return lines.join('\n');
}
