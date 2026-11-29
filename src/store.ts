import type { User } from 'firebase/auth';
import {
  type AddressDoc,
  type BookingDoc,
  type FavouriteDoc,
  type OrderDoc,
  type OrderItemInput,
  type UserProfileDoc,
  cancelOrderInFirestore,
  createBookingInFirestore,
  createOrderInFirestore,
  deleteAddressDoc,
  fetchAddresses,
  fetchFavourites,
  fetchOrderWithItems,
  fetchUserBookings,
  fetchUserOrders,
  fetchUserProfile,
  removeFavouriteDoc,
  saveAddressDoc,
  saveFavouriteDoc,
  syncUserProfile,
  updateUserProfileDoc,
} from './firebase';
import type { Recipe } from './data';

export interface CartItem {
  id: string;
  name: string;
  vendor: string;
  emoji: string;
  image?: string;
  unitPrice: number;
  quantity: number;
}

export interface VendorCartGroup {
  vendor: string;
  items: CartItem[];
  groupSubtotal: number;
}

export interface LocalFavourite {
  itemId: string;
  itemType: 'food' | 'grocery' | 'recipe' | 'chef' | 'restaurant';
  name: string;
  vendor: string;
  price: number;
  emoji: string;
  image?: string;
}

const CART_KEY = 'cravebowl_cart_v1';
const FAVS_KEY = 'cravebowl_favs_v1';
const ORDERS_KEY = 'cravebowl_orders_v1';
const ADDRS_KEY = 'cravebowl_addrs_v1';
const BOOKINGS_KEY = 'cravebowl_bookings_v1';
const CITY_KEY = 'cravebowl_city_v1';

export const CITIES = ['Ibadan, Oyo', 'Lagos, Nigeria', 'Abuja, FCT'] as const;
export const DELIVERY_FEE = 800;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

type Listener = () => void;
const listeners = new Set<Listener>();

export const storeState = {
  cart: readJson<CartItem[]>(CART_KEY, []),
  favourites: readJson<LocalFavourite[]>(FAVS_KEY, []),
  orders: readJson<OrderDoc[]>(ORDERS_KEY, []),
  addresses: readJson<AddressDoc[]>(ADDRS_KEY, []),
  bookings: readJson<BookingDoc[]>(BOOKINGS_KEY, []),
  city: readJson<string>(CITY_KEY, 'Ibadan, Oyo'),
  user: null as User | null,
  profile: null as UserProfileDoc | null,
  authReady: false,
  drawerOpen: false,
  userMenuOpen: false,
};

function notify(): void {
  listeners.forEach((fn) => fn());
}

export function subscribeStore(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setCity(city: string): void {
  storeState.city = city;
  writeJson(CITY_KEY, city);
  notify();
}

export function setDrawerOpen(open: boolean): void {
  storeState.drawerOpen = open;
  notify();
}

export function setUserMenuOpen(open: boolean): void {
  storeState.userMenuOpen = open;
  notify();
}

export function addToCart(item: Omit<CartItem, 'quantity'>, qty = 1): void {
  const existing = storeState.cart.find((c) => c.id === item.id);
  if (existing) {
    existing.quantity = Math.min(99, existing.quantity + qty);
    if (item.image && !existing.image) existing.image = item.image;
  } else {
    storeState.cart.push({ ...item, quantity: qty });
  }
  writeJson(CART_KEY, storeState.cart);
  notify();
}

export function addRecipeIngredientsToCart(recipe: Recipe): number {
  for (const ing of recipe.ingredients) {
    addToCart(
      {
        id: ing.id,
        name: `${ing.name} (${ing.unit})`,
        vendor: `Cook It · ${recipe.name}`,
        emoji: ing.emoji,
        image: recipe.image,
        unitPrice: ing.priceNum,
      },
      1
    );
  }
  return recipe.ingredients.length;
}

export function updateCartQty(id: string, delta: number): void {
  const idx = storeState.cart.findIndex((c) => c.id === id);
  if (idx === -1) return;
  const next = storeState.cart[idx].quantity + delta;
  if (next <= 0) {
    storeState.cart.splice(idx, 1);
  } else {
    storeState.cart[idx].quantity = Math.min(99, next);
  }
  writeJson(CART_KEY, storeState.cart);
  notify();
}

export function removeCartItem(id: string): void {
  storeState.cart = storeState.cart.filter((c) => c.id !== id);
  writeJson(CART_KEY, storeState.cart);
  notify();
}

export function clearCart(): void {
  storeState.cart = [];
  writeJson(CART_KEY, storeState.cart);
  notify();
}

export function getCartTotals(): {
  count: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  groups: VendorCartGroup[];
} {
  let count = 0;
  let subtotal = 0;
  const map = new Map<string, VendorCartGroup>();
  for (const item of storeState.cart) {
    count += item.quantity;
    const line = item.unitPrice * item.quantity;
    subtotal += line;
    const existing = map.get(item.vendor);
    if (existing) {
      existing.items.push(item);
      existing.groupSubtotal += line;
    } else {
      map.set(item.vendor, {
        vendor: item.vendor,
        items: [item],
        groupSubtotal: line,
      });
    }
  }
  const deliveryFee = count > 0 ? DELIVERY_FEE : 0;
  return {
    count,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    groups: Array.from(map.values()),
  };
}

export function isFavourite(itemId: string): boolean {
  return storeState.favourites.some((f) => f.itemId === itemId);
}

export async function toggleFavourite(fav: LocalFavourite): Promise<boolean> {
  const exists = isFavourite(fav.itemId);
  if (exists) {
    storeState.favourites = storeState.favourites.filter((f) => f.itemId !== fav.itemId);
  } else {
    storeState.favourites = [fav, ...storeState.favourites];
  }
  writeJson(FAVS_KEY, storeState.favourites);
  notify();

  const user = storeState.user;
  if (user && user.emailVerified) {
    try {
      if (exists) {
        await removeFavouriteDoc(user.uid, fav.itemId);
      } else {
        await saveFavouriteDoc(user.uid, fav);
      }
    } catch {
      // Already saved locally
    }
  }
  return !exists;
}

export async function handleAuthChanged(user: User | null): Promise<void> {
  storeState.user = user;
  storeState.authReady = true;
  storeState.userMenuOpen = false;

  if (!user) {
    storeState.profile = null;
    notify();
    return;
  }

  storeState.profile = {
    uid: user.uid,
    displayName: user.displayName || user.email?.split('@')[0] || 'Customer',
    email: user.email || '',
    phone: '',
  };
  notify();

  if (user.emailVerified) {
    try {
      const profile = (await fetchUserProfile(user)) || (await syncUserProfile(user));
      if (profile) storeState.profile = profile;

      const [remoteAddrs, remoteFavs, remoteOrders, remoteBookings] = await Promise.all([
        fetchAddresses(user.uid),
        fetchFavourites(user.uid),
        fetchUserOrders(user.uid),
        fetchUserBookings(user.uid),
      ]);

      storeState.addresses = remoteAddrs;
      writeJson(ADDRS_KEY, remoteAddrs);

      // Merge local guest favourites into Firestore on sign-in
      const localFavs = storeState.favourites;
      const mergedMap = new Map<string, LocalFavourite>();
      for (const rf of remoteFavs) {
        mergedMap.set(rf.itemId, {
          itemId: rf.itemId,
          itemType: rf.itemType,
          name: rf.name,
          vendor: rf.vendor,
          price: rf.price,
          emoji: rf.emoji,
        });
      }
      for (const lf of localFavs) {
        if (!mergedMap.has(lf.itemId)) {
          mergedMap.set(lf.itemId, lf);
          saveFavouriteDoc(user.uid, lf).catch(() => {});
        }
      }
      storeState.favourites = Array.from(mergedMap.values());
      writeJson(FAVS_KEY, storeState.favourites);

      storeState.orders = remoteOrders;
      writeJson(ORDERS_KEY, remoteOrders);

      storeState.bookings = remoteBookings;
      writeJson(BOOKINGS_KEY, remoteBookings);
    } catch {
      // Keep local fallback state on transient network failure
    }
  }
  notify();
}

export async function updateProfileInfo(displayName: string, phone: string): Promise<void> {
  const user = storeState.user;
  if (!user) throw new Error('Not signed in');
  await updateUserProfileDoc(user, displayName, phone);
  storeState.profile = {
    uid: user.uid,
    displayName,
    email: user.email || '',
    phone,
  };
  notify();
}

export async function addSavedAddress(addr: Omit<AddressDoc, 'id' | 'userId'>): Promise<AddressDoc> {
  const user = storeState.user;
  if (user && user.emailVerified) {
    const saved = await saveAddressDoc(user.uid, addr);
    storeState.addresses = [saved, ...storeState.addresses];
    writeJson(ADDRS_KEY, storeState.addresses);
    notify();
    return saved;
  }
  const localAddr: AddressDoc = {
    id: `addr_${Date.now()}`,
    userId: user?.uid || 'local',
    ...addr,
  };
  storeState.addresses = [localAddr, ...storeState.addresses];
  writeJson(ADDRS_KEY, storeState.addresses);
  notify();
  return localAddr;
}

export async function removeSavedAddress(addressId: string): Promise<void> {
  storeState.addresses = storeState.addresses.filter((a) => a.id !== addressId);
  writeJson(ADDRS_KEY, storeState.addresses);
  notify();
  const user = storeState.user;
  if (user && user.emailVerified) {
    await deleteAddressDoc(user.uid, addressId);
  }
}

export async function placeOrder(input: {
  address: string;
  phone: string;
  notes: string;
}): Promise<OrderDoc> {
  const user = storeState.user;
  if (!user) throw new Error('Please sign in to place an order.');
  const totals = getCartTotals();
  if (totals.count === 0) throw new Error('Your cart is empty.');

  const orderNumber = `CB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const items: OrderItemInput[] = storeState.cart.map((c) => ({
    itemId: c.id,
    name: c.name,
    vendor: c.vendor,
    emoji: c.emoji,
    unitPrice: c.unitPrice,
    quantity: c.quantity,
  }));

  const itemsSummary = items
    .map((it) => `${it.quantity}x ${it.name}`)
    .join(', ')
    .slice(0, 480);

  let created: OrderDoc;
  if (user.emailVerified) {
    created = await createOrderInFirestore(
      user.uid,
      {
        orderNumber,
        status: 'confirmed',
        paymentMethod: 'pay_on_delivery',
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        address: input.address,
        phone: input.phone,
        notes: input.notes,
        itemCount: totals.count,
        itemsSummary,
      },
      items
    );
  } else {
    created = {
      id: orderNumber,
      userId: user.uid,
      orderNumber,
      status: 'confirmed',
      paymentMethod: 'pay_on_delivery',
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      address: input.address,
      phone: input.phone,
      notes: input.notes,
      itemCount: totals.count,
      itemsSummary,
      createdAtMs: Date.now(),
      items,
    };
  }

  storeState.orders = [created, ...storeState.orders.filter((o) => o.id !== created.id)];
  writeJson(ORDERS_KEY, storeState.orders);
  clearCart();
  notify();
  return created;
}

export async function getOrderById(idOrNumber: string): Promise<OrderDoc | null> {
  const local = storeState.orders.find(
    (o) => o.id === idOrNumber || o.orderNumber === idOrNumber
  );
  if (local && local.items && local.items.length > 0) return local;

  const user = storeState.user;
  if (user && user.emailVerified) {
    try {
      const targetId = local?.id || idOrNumber;
      const fetched = await fetchOrderWithItems(user.uid, targetId);
      if (fetched) {
        storeState.orders = [
          fetched,
          ...storeState.orders.filter((o) => o.id !== fetched.id),
        ];
        writeJson(ORDERS_KEY, storeState.orders);
        return fetched;
      }
    } catch {
      // Fallback to local summary if available
    }
  }
  return local || null;
}

export async function cancelOrder(orderId: string): Promise<void> {
  const target = storeState.orders.find((o) => o.id === orderId);
  if (!target || target.status !== 'confirmed') return;
  target.status = 'cancelled';
  writeJson(ORDERS_KEY, storeState.orders);
  notify();

  const user = storeState.user;
  if (user && user.emailVerified) {
    await cancelOrderInFirestore(user.uid, orderId);
  }
}

export async function submitChefBooking(input: {
  chefSlug: string;
  chefName: string;
  bookingType: 'event' | 'in-house';
  eventDate: string;
  guests: number;
  address: string;
  phone: string;
  notes: string;
}): Promise<BookingDoc> {
  const bookingRef = `CHEF-${Math.floor(1000 + Math.random() * 9000)}`;
  const user = storeState.user;

  // Also record on backend API so guest bookings persist in-session
  await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, bookingRef }),
  }).catch(() => {});

  let created: BookingDoc;
  if (user && user.emailVerified) {
    created = await createBookingInFirestore(user.uid, {
      bookingRef,
      chefSlug: input.chefSlug,
      chefName: input.chefName,
      bookingType: input.bookingType,
      eventDate: input.eventDate,
      guests: input.guests,
      address: input.address,
      phone: input.phone,
      notes: input.notes,
      status: 'requested',
    });
  } else {
    created = {
      id: bookingRef,
      userId: user?.uid || 'guest',
      bookingRef,
      chefSlug: input.chefSlug,
      chefName: input.chefName,
      bookingType: input.bookingType,
      eventDate: input.eventDate,
      guests: input.guests,
      address: input.address,
      phone: input.phone,
      notes: input.notes,
      status: 'requested',
      createdAtMs: Date.now(),
    };
  }

  storeState.bookings = [created, ...storeState.bookings];
  writeJson(BOOKINGS_KEY, storeState.bookings);
  notify();
  return created;
}
