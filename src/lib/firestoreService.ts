import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { CartItem, SavedOrder } from '../types/bakery';
import { db, handleFirestoreError, OperationType } from './firebase';

function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function sanitizeCartItems(items: CartItem[]): Record<string, unknown>[] {
  return items.slice(0, 30).map((item) => {
    const clean: Record<string, unknown> = {
      key: clip(item.key, 160),
      productId: clip(item.productId, 80),
      productName: clip(item.productName, 120),
      category: clip(item.category, 60),
      image: clip(item.image, 300),
      sizeId: clip(item.sizeId, 40),
      sizeLabel: clip(item.sizeLabel, 80),
      unitPrice: Number(item.unitPrice),
      quantity: Number(item.quantity),
    };
    if (item.greetingNote && item.greetingNote.trim()) {
      clean.greetingNote = clip(item.greetingNote, 80);
    }
    return clean;
  });
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = clip(user.displayName || 'Pelanggan Nirmala', 100) || 'Pelanggan';
    const emailPayload = user.email ? { email: clip(user.email, 160) } : {};

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        ...emailPayload,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        ...emailPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCartFromFirestore(uid: string): Promise<CartItem[] | null> {
  const path = `carts/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'carts', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return Array.isArray(data.items) ? (data.items as CartItem[]) : [];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCartToFirestore(uid: string, items: CartItem[]): Promise<void> {
  const path = `carts/${uid}`;
  try {
    await setDoc(doc(db, 'carts', uid), {
      ownerId: uid,
      items: sanitizeCartItems(items),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderInFirestore(
  uid: string,
  order: SavedOrder
): Promise<SavedOrder> {
  const orderId = sanitizeId(order.id);
  const path = `orders/${orderId}`;

  const payload: Record<string, unknown> = {
    orderId,
    ownerId: uid,
    type: order.type,
    status: 'Menunggu Konfirmasi',
    customerName: clip(order.customerName, 120),
    customerPhone: clip(order.customerPhone, 24),
    deliveryMethod: order.deliveryMethod,
    deliveryDate: clip(order.deliveryDate, 20),
    deliverySlot: clip(order.deliverySlot, 60),
    paymentMethod: order.paymentMethod,
    items: order.type === 'catalog' ? sanitizeCartItems(order.items) : [],
    subtotal: Number(order.subtotal),
    deliveryFee: Number(order.deliveryFee),
    total: Number(order.subtotal) + Number(order.deliveryFee),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.notes && order.notes.trim()) {
    payload.notes = clip(order.notes, 300);
  }

  if (order.deliveryMethod === 'delivery' && order.address) {
    payload.address = clip(order.address, 400);
    payload.postalCode = clip(order.postalCode || '00000', 12);
  }

  if (order.type === 'custom' && order.customSummary) {
    payload.customSummary = {
      occasion: clip(order.customSummary.occasion, 80),
      size: clip(order.customSummary.size, 80),
      flavor: clip(order.customSummary.flavor, 100),
      filling: clip(order.customSummary.filling, 100),
      inscription: clip(order.customSummary.inscription, 80),
    };
  }

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return {
      ...order,
      id: orderId,
      ownerId: uid,
      status: 'Menunggu Konfirmasi',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadOrdersFromFirestore(uid: string): Promise<SavedOrder[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const results: SavedOrder[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const createdAtValue =
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : typeof data.createdAt === 'string'
            ? data.createdAt
            : new Date().toISOString();

      return {
        id: String(data.orderId || docSnap.id),
        ownerId: String(data.ownerId || uid),
        createdAt: createdAtValue,
        type: data.type === 'custom' ? 'custom' : 'catalog',
        status: data.status as SavedOrder['status'],
        customerName: String(data.customerName || ''),
        customerPhone: String(data.customerPhone || ''),
        deliveryMethod: data.deliveryMethod === 'pickup' ? 'pickup' : 'delivery',
        deliveryDate: String(data.deliveryDate || ''),
        deliverySlot: String(data.deliverySlot || ''),
        address: data.address ? String(data.address) : undefined,
        postalCode: data.postalCode ? String(data.postalCode) : undefined,
        paymentMethod: data.paymentMethod as SavedOrder['paymentMethod'],
        notes: data.notes ? String(data.notes) : undefined,
        items: Array.isArray(data.items) ? (data.items as CartItem[]) : [],
        subtotal: Number(data.subtotal || 0),
        deliveryFee: Number(data.deliveryFee || 0),
        total: Number(data.total || 0),
        customSummary: data.customSummary as SavedOrder['customSummary'],
      };
    });

    return results.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelOrderInFirestore(orderId: string): Promise<void> {
  const safeId = sanitizeId(orderId);
  const path = `orders/${safeId}`;
  try {
    await updateDoc(doc(db, 'orders', safeId), {
      status: 'Dibatalkan',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
