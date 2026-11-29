import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  writeBatch,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function mapAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact support for help.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). Use "Continue with Google" below or enable it in the console.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Browser blocked the Google sign-in popup. Please allow popups for this site.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  const res = await signInWithPopup(auth, provider);
  await syncUserProfile(res.user);
  return res.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const res = await signInWithEmailAndPassword(auth, email, password);
  if (res.user.emailVerified) {
    await syncUserProfile(res.user);
  }
  return res.user;
}

export async function signUpWithEmail(name: string, email: string, password: string): Promise<User> {
  const res = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(res.user, { displayName: name });
  try {
    await sendEmailVerification(res.user);
  } catch {
    // Non-fatal if verification email rate-limited
  }
  return res.user;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function logOutUser(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
}

export interface AddressDoc {
  id: string;
  userId: string;
  label: string;
  street: string;
  city: string;
  phone: string;
  notes?: string;
}

export interface FavouriteDoc {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'food' | 'grocery' | 'recipe' | 'chef' | 'restaurant';
  name: string;
  vendor: string;
  price: number;
  emoji: string;
}

export interface OrderItemInput {
  itemId: string;
  name: string;
  vendor: string;
  emoji: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderDoc {
  id: string;
  userId: string;
  orderNumber: string;
  status: 'confirmed' | 'preparing' | 'delivered' | 'cancelled';
  paymentMethod: 'pay_on_delivery';
  subtotal: number;
  deliveryFee: number;
  total: number;
  address: string;
  phone: string;
  notes?: string;
  itemCount: number;
  itemsSummary: string;
  createdAtMs: number;
  items?: OrderItemInput[];
}

export interface BookingDoc {
  id: string;
  userId: string;
  bookingRef: string;
  chefSlug: string;
  chefName: string;
  bookingType: 'event' | 'in-house';
  eventDate: string;
  guests: number;
  address: string;
  phone: string;
  notes?: string;
  status: 'requested' | 'confirmed' | 'cancelled';
  createdAtMs: number;
}

function toSafeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
}

export async function syncUserProfile(user: User): Promise<UserProfileDoc | null> {
  if (!user.emailVerified) return null;
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        displayName: (user.displayName || user.email?.split('@')[0] || 'CraveBowl User').slice(0, 100),
        email: (user.email || '').slice(0, 200),
        phone: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return {
        uid: payload.uid,
        displayName: payload.displayName,
        email: payload.email,
        phone: '',
      };
    }
    const data = snap.data();
    return {
      uid: data.uid,
      displayName: data.displayName,
      email: data.email,
      phone: data.phone || '',
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchUserProfile(user: User): Promise<UserProfileDoc | null> {
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      displayName: d.displayName,
      email: d.email,
      phone: d.phone || '',
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function updateUserProfileDoc(
  user: User,
  displayName: string,
  phone: string
): Promise<void> {
  await updateProfile(user, { displayName: displayName.slice(0, 100) });
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: displayName.slice(0, 100),
        email: (user.email || '').slice(0, 200),
        phone: phone.slice(0, 30),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          displayName: displayName.slice(0, 100),
          email: (user.email || snap.data().email || '').slice(0, 200),
          phone: phone.slice(0, 30),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchAddresses(uid: string): Promise<AddressDoc[]> {
  const path = `users/${uid}/addresses`;
  try {
    const q = query(collection(db, 'users', uid, 'addresses'), where('userId', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        label: data.label,
        street: data.street,
        city: data.city,
        phone: data.phone,
        notes: data.notes || '',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveAddressDoc(
  uid: string,
  addr: Omit<AddressDoc, 'id' | 'userId'>
): Promise<AddressDoc> {
  const id = `addr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${uid}/addresses/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', id), {
      userId: uid,
      label: addr.label.slice(0, 40),
      street: addr.street.slice(0, 200),
      city: addr.city.slice(0, 80),
      phone: addr.phone.slice(0, 30),
      notes: (addr.notes || '').slice(0, 300),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, userId: uid, ...addr };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteAddressDoc(uid: string, addressId: string): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchFavourites(uid: string): Promise<FavouriteDoc[]> {
  const path = `users/${uid}/favourites`;
  try {
    const q = query(collection(db, 'users', uid, 'favourites'), where('userId', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        itemId: data.itemId,
        itemType: data.itemType,
        name: data.name,
        vendor: data.vendor,
        price: data.price,
        emoji: data.emoji,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveFavouriteDoc(
  uid: string,
  fav: Omit<FavouriteDoc, 'id' | 'userId'>
): Promise<void> {
  const id = toSafeId(fav.itemId);
  const path = `users/${uid}/favourites/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'favourites', id), {
      userId: uid,
      itemId: id,
      itemType: fav.itemType,
      name: fav.name.slice(0, 120),
      vendor: fav.vendor.slice(0, 120),
      price: Number(fav.price) || 0,
      emoji: fav.emoji.slice(0, 16),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function removeFavouriteDoc(uid: string, itemId: string): Promise<void> {
  const id = toSafeId(itemId);
  const path = `users/${uid}/favourites/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'favourites', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createOrderInFirestore(
  uid: string,
  order: Omit<OrderDoc, 'id' | 'userId' | 'createdAtMs'>,
  items: OrderItemInput[]
): Promise<OrderDoc> {
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${uid}/orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'users', uid, 'orders', orderId);
    batch.set(orderRef, {
      userId: uid,
      orderNumber: order.orderNumber,
      status: 'confirmed',
      paymentMethod: 'pay_on_delivery',
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      address: order.address.slice(0, 240),
      phone: order.phone.slice(0, 30),
      notes: (order.notes || '').slice(0, 400),
      itemCount: order.itemCount,
      itemsSummary: order.itemsSummary.slice(0, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const itemDocId = `${toSafeId(it.itemId)}_${i}`;
      const itemRef = doc(db, 'users', uid, 'orders', orderId, 'items', itemDocId);
      batch.set(itemRef, {
        userId: uid,
        orderId,
        itemId: toSafeId(it.itemId),
        name: it.name.slice(0, 120),
        vendor: it.vendor.slice(0, 120),
        emoji: it.emoji.slice(0, 16),
        unitPrice: it.unitPrice,
        quantity: it.quantity,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return {
      ...order,
      id: orderId,
      userId: uid,
      createdAtMs: Date.now(),
      items,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchUserOrders(uid: string): Promise<OrderDoc[]> {
  const path = `users/${uid}/orders`;
  try {
    const q = query(
      collection(db, 'users', uid, 'orders'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        userId: data.userId,
        orderNumber: data.orderNumber,
        status: data.status,
        paymentMethod: data.paymentMethod,
        subtotal: data.subtotal,
        deliveryFee: data.deliveryFee,
        total: data.total,
        address: data.address,
        phone: data.phone,
        notes: data.notes || '',
        itemCount: data.itemCount,
        itemsSummary: data.itemsSummary,
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchOrderWithItems(uid: string, orderId: string): Promise<OrderDoc | null> {
  const path = `users/${uid}/orders/${orderId}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'orders', orderId));
    if (!snap.exists()) return null;
    const data = snap.data();
    const ts = data.createdAt as Timestamp | undefined;
    const itemsSnap = await getDocs(
      query(collection(db, 'users', uid, 'orders', orderId, 'items'), where('userId', '==', uid))
    );
    const items: OrderItemInput[] = itemsSnap.docs.map((it) => {
      const idata = it.data();
      return {
        itemId: idata.itemId,
        name: idata.name,
        vendor: idata.vendor,
        emoji: idata.emoji,
        unitPrice: idata.unitPrice,
        quantity: idata.quantity,
      };
    });
    return {
      id: snap.id,
      userId: data.userId,
      orderNumber: data.orderNumber,
      status: data.status,
      paymentMethod: data.paymentMethod,
      subtotal: data.subtotal,
      deliveryFee: data.deliveryFee,
      total: data.total,
      address: data.address,
      phone: data.phone,
      notes: data.notes || '',
      itemCount: data.itemCount,
      itemsSummary: data.itemsSummary,
      createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      items,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function cancelOrderInFirestore(uid: string, orderId: string): Promise<void> {
  const path = `users/${uid}/orders/${orderId}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'orders', orderId),
      { status: 'cancelled', updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function createBookingInFirestore(
  uid: string,
  booking: Omit<BookingDoc, 'id' | 'userId' | 'createdAtMs'>
): Promise<BookingDoc> {
  const id = `bkg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${uid}/bookings/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'bookings', id), {
      userId: uid,
      bookingRef: booking.bookingRef,
      chefSlug: toSafeId(booking.chefSlug),
      chefName: booking.chefName.slice(0, 120),
      bookingType: booking.bookingType,
      eventDate: booking.eventDate.slice(0, 40),
      guests: booking.guests,
      address: booking.address.slice(0, 240),
      phone: booking.phone.slice(0, 30),
      notes: (booking.notes || '').slice(0, 400),
      status: 'requested',
      createdAt: serverTimestamp(),
    });
    return { ...booking, id, userId: uid, createdAtMs: Date.now() };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchUserBookings(uid: string): Promise<BookingDoc[]> {
  const path = `users/${uid}/bookings`;
  try {
    const q = query(collection(db, 'users', uid, 'bookings'), where('userId', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        userId: data.userId,
        bookingRef: data.bookingRef,
        chefSlug: data.chefSlug,
        chefName: data.chefName,
        bookingType: data.bookingType,
        eventDate: data.eventDate,
        guests: data.guests,
        address: data.address,
        phone: data.phone,
        notes: data.notes || '',
        status: data.status,
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
