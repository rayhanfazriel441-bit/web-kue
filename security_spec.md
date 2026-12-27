# Security Specification — Rumah Kue Nirmala

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified Firestore path denies read and write access (`allow read, write: if false;`).
2. **Identity & Email Verification**: All standard write mutations require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Owner Isolation & PII Protection**: `/orders/{orderId}` stores PII (`customerName`, `customerPhone`, `address`). Only the order's `ownerId` or a verified admin (`rayhanfazriel441@gmail.com` with `email_verified == true` or document in `/admins/{uid}`) may `get` or `list` orders.
4. **No Self-Assigned Roles**: `/users/{userId}` restricts `role` strictly to `'customer'`. `/admins/{adminId}` denies all client writes.
5. **Immutable Audit Fields & Server Timestamps**: `ownerId`, `orderId`, `type`, `subtotal`, `deliveryFee`, `total`, and `createdAt` cannot change after creation. `createdAt` and `updatedAt` must equal `request.time`.
6. **Terminal State Locking**: Once an order reaches `'Selesai'` or `'Dibatalkan'`, non-admin updates are blocked permanently.
7. **Bounded Arrays & Strict Schemas**: `items` arrays are capped at `<= 30` elements, strings have explicit `.size()` bounds, and document IDs match `^[a-zA-Z0-9_\\-]+$` (max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Order Create**: `{ "ownerId": "victim_uid", "status": "Menunggu Konfirmasi" }` created by `attacker_uid`.
2. **Unverified Email Write**: Creating `/orders/NRM-1001` with `request.auth.token.email_verified == false`.
3. **Shadow Field Injection (Ghost Field)**: Adding `"isPaid": true` or `"discountVerified": true` to `/orders/NRM-1001`.
4. **Role Escalation in User Profile**: Creating `/users/u1` with `"role": "admin"`.
5. **Self-Admin Promotion**: Writing `/admins/attacker_uid` directly from client SDK.
6. **Status Skipping by Customer**: Updating `/orders/NRM-1001` directly from `'Menunggu Konfirmasi'` to `'Selesai'` as non-admin.
7. **Total Price Tampering**: Updating `/orders/NRM-1001` to set `"total": 0` while changing `"notes"`.
8. **Update After Terminal State**: Customer modifying `"notes"` after `status` is `'Dibatalkan'`.
9. **PII Blanket List Scraping**: Non-admin running `list` on `/orders` without filtering `where('ownerId', '==', uid)`.
10. **PII Cross-User Read**: User B calling `get` on User A's `/orders/NRM-1001` or `/users/userA`.
11. **Client Timestamp Forgery**: Setting `"createdAt"` to a fake past timestamp instead of `request.time`.
12. **ID Poisoning & Payload Bloat**: Using an ID containing invalid characters or a 200-char ID, or sending `items` with 31+ entries.
