/**
 * Dirty Dozen security rule verification specification for CraveBowl Firestore rules.
 * Designed for Firebase Emulator Suite (@firebase/rules-unit-testing).
 */
export const dirtyDozenCases = [
  { name: '1. Unauthenticated read of /users/uid1', path: '/users/uid1', op: 'get', auth: null, expect: 'PERMISSION_DENIED' },
  { name: '2. Cross-user read of /users/uid2 by uid1', path: '/users/uid2', op: 'get', auth: { uid: 'uid1', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { name: '3. Cross-user list of /users/uid2/orders by uid1', path: '/users/uid2/orders', op: 'list', auth: { uid: 'uid1', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { name: '4. Unverified user write to /users/uid1', path: '/users/uid1', op: 'create', auth: { uid: 'uid1', email_verified: false }, expect: 'PERMISSION_DENIED' },
  { name: '5. Shadow field isAdmin on user profile create', path: '/users/uid1', op: 'create', data: { uid: 'uid1', displayName: 'A', email: 'a@b.com', isAdmin: true }, expect: 'PERMISSION_DENIED' },
  { name: '6. Mutating immutable uid on profile update', path: '/users/uid1', op: 'update', data: { uid: 'uid2' }, expect: 'PERMISSION_DENIED' },
  { name: '7. Spoofed userId on order create', path: '/users/uid1/orders/ord1', op: 'create', data: { userId: 'uid2', status: 'confirmed' }, expect: 'PERMISSION_DENIED' },
  { name: '8. State shortcutting order status=delivered on create', path: '/users/uid1/orders/ord1', op: 'create', data: { userId: 'uid1', status: 'delivered' }, expect: 'PERMISSION_DENIED' },
  { name: '9. Client-supplied timestamp instead of request.time', path: '/users/uid1/orders/ord1', op: 'create', data: { createdAt: '2026-01-01T00:00:00Z' }, expect: 'PERMISSION_DENIED' },
  { name: '10. Updating cancelled order back to confirmed', path: '/users/uid1/orders/ord1', op: 'update', existingStatus: 'cancelled', data: { status: 'confirmed' }, expect: 'PERMISSION_DENIED' },
  { name: '11. Orphaned OrderItem without parent order', path: '/users/uid1/orders/missing/items/item1', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '12. Resource poisoning with oversized street string (>200 chars)', path: '/users/uid1/addresses/addr1', op: 'create', data: { street: 'x'.repeat(300) }, expect: 'PERMISSION_DENIED' },
];
