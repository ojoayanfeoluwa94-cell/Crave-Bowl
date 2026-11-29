# CraveBowl Firestore Security Specification

## 1. Data Invariants
1. All user PII (`users/{userId}`), saved addresses (`/users/{userId}/addresses/{addressId}`), favourites (`/users/{userId}/favourites/{favId}`), orders (`/users/{userId}/orders/{orderId}`), order items (`/users/{userId}/orders/{orderId}/items/{itemId}`), and chef bookings (`/users/{userId}/bookings/{bookingId}`) are strictly owned by `userId == request.auth.uid`.
2. Every write requires an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`).
3. Document IDs must pass `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. Timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
5. `Order.status` starts as `'confirmed'` and once `'delivered'` or `'cancelled'` is terminally locked.
6. `OrderItem` creation requires the parent order to exist (`exists(/users/{userId}/orders/{orderId})` or `existsAfter(/users/{userId}/orders/{orderId})`).
7. No blanket `isSignedIn()` reads or unbounded client-trusted list queries.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/uid1`: `auth: null` -> DENIED.
2. Cross-user read of `/users/uid2` by `uid1`: DENIED.
3. Cross-user list of `/users/uid2/orders` by `uid1`: DENIED.
4. Unverified email write to `/users/uid1` (`email_verified: false`): DENIED.
5. Profile creation with shadow field (`isAdmin: true`): DENIED by `hasOnly(...)`.
6. Profile update mutating immutable `uid` or `createdAt`: DENIED.
7. Order creation with spoofed `userId: "uid2"` by `uid1`: DENIED.
8. Order creation with fake `status: "delivered"` instead of `"confirmed"`: DENIED.
9. Order creation with spoofed `createdAt` (client timestamp instead of `request.time`): DENIED.
10. Order update after terminal status `'cancelled'` or `'delivered'`: DENIED.
11. OrderItem creation referencing non-existent parent `orderId`: DENIED by `existsAfter(...)`.
12. Resource poisoning with 5KB `street` or 500-char `addressId`: DENIED by `isValidId` and `.size()`.
