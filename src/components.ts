import {
  type Chef,
  type Recipe,
  type Restaurant,
  type Supermarket,
  chefs,
  foods,
  formatNaira,
  getVendorBrandInfo,
  recipes,
  restaurants,
  supermarkets,
  testimonials,
} from './data';
import { logOutUser } from './firebase';
import { navigate } from './router';
import {
  CITIES,
  addRecipeIngredientsToCart,
  addToCart,
  getCartTotals,
  isFavourite,
  removeCartItem,
  setCity,
  setDrawerOpen,
  setUserMenuOpen,
  storeState,
  toggleFavourite,
  updateCartQty,
} from './store';

export function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function findItemImageById(itemId: string): string {
  const f = foods.find((x) => x.id === itemId);
  if (f?.image) return f.image;

  for (const r of restaurants) {
    if (r.id === itemId) return r.coverImage;
    const m = r.menu.find((x) => x.id === itemId);
    if (m?.image) return m.image;
  }

  for (const s of supermarkets) {
    const g = s.items.find((x) => x.id === itemId);
    if (g?.image) return g.image;
  }

  const rec = recipes.find((x) => x.id === itemId);
  if (rec?.image) return rec.image;

  const ch = chefs.find((x) => x.id === itemId);
  if (ch?.image) return ch.image;

  return '';
}

export function renderMediaBoxHTML(opts: {
  image?: string;
  alt: string;
  name: string;
  variant: 'square' | 'chef' | 'cover';
  width: number;
  height: number;
}): string {
  const { image, alt, name, variant, width, height } = opts;
  const fallbackHTML = `
    <div class="cb-img-fallback cb-img-fallback--${variant}" style="display:${image ? 'none' : 'flex'};">
      <img src="/assets/brand/crave-bowl-icon.png" alt="CraveBowl" width="44" height="44" loading="lazy" class="cb-fallback-bowl" />
      <span class="cb-fallback-name">${esc(name)}</span>
    </div>
  `;

  return `
    <div class="cb-media-wrap cb-media-wrap--${variant}">
      ${
        image
          ? `<img
              src="${esc(image)}"
              alt="${esc(alt)}"
              width="${width}"
              height="${height}"
              loading="lazy"
              class="cb-media-img cb-media-img--${variant}"
              onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"
            />`
          : ''
      }
      ${fallbackHTML}
    </div>
  `;
}

export function renderVendorBadgeHTML(vendorName: string, size: 'card' | 'drawer' | 'hero' = 'drawer'): string {
  const info = getVendorBrandInfo(vendorName);
  if (info.isSupermarket && info.logo) {
    return `
      <span class="cb-mkt-badge cb-mkt-badge--${size}" title="${esc(info.name)}">
        <img src="${esc(info.logo)}" alt="${esc(info.name)}" width="48" height="48" loading="lazy" />
      </span>
    `;
  }
  if (info.logo) {
    return `
      <span class="cb-rest-logo-circle cb-rest-logo-circle--${size}" title="${esc(info.name)}">
        <img src="${esc(info.logo)}" alt="${esc(info.name)}" width="48" height="48" loading="lazy" />
      </span>
    `;
  }
  return `
    <span class="cb-rest-initials-circle cb-rest-initials-circle--${size}" aria-hidden="true" title="${esc(info.name)}">
      ${esc(info.initials)}
    </span>
  `;
}

let toastTimer: number | undefined;
export function showToast(msg: string): void {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('show'), 2800);
}

export function updateCartBadge(): void {
  const totals = getCartTotals();
  const badge = document.getElementById('cart-count');
  if (badge) {
    badge.textContent = String(totals.count);
  }
  const mobileBadge = document.getElementById('mobile-cart-count');
  if (mobileBadge) {
    mobileBadge.textContent = String(totals.count);
    mobileBadge.style.display = totals.count > 0 ? 'flex' : 'none';
  }
}

function pulseCartBadge(): void {
  const badge = document.getElementById('cart-count');
  if (!badge) return;
  badge.style.transform = 'scale(1.45)';
  window.setTimeout(() => {
    badge.style.transform = 'scale(1)';
  }, 260);
}

export function renderFoodCardHTML(
  item: {
    id: string;
    name: string;
    vendor: string;
    vendorSlug?: string;
    vendorLogo?: string;
    price: string;
    priceNum: number;
    emoji: string;
    image?: string;
    alt?: string;
    rating: string;
  },
  itemType: 'food' | 'grocery'
): string {
  const faved = isFavourite(item.id);
  const href =
    itemType === 'food'
      ? `/restaurants/${esc(item.vendorSlug || '')}`
      : `/groceries/${esc(item.vendorSlug || '')}`;
  const media = renderMediaBoxHTML({
    image: item.image,
    alt: item.alt || item.name,
    name: item.name,
    variant: 'square',
    width: 400,
    height: 400,
  });

  return `
    <div class="food-card" data-card-href="${item.vendorSlug ? href : ''}">
      <div class="food-card-img-wrap">
        ${media}
        ${
          itemType === 'grocery'
            ? `<div class="cb-card-vendor-badge-pos">${renderVendorBadgeHTML(item.vendor, 'card')}</div>`
            : ''
        }
      </div>
      <button
        type="button"
        class="heart-btn ${faved ? 'is-faved' : ''}"
        aria-label="Save ${esc(item.name)} to favourites"
        data-fav-id="${esc(item.id)}"
        data-fav-type="${itemType}"
        data-fav-name="${esc(item.name)}"
        data-fav-vendor="${esc(item.vendor)}"
        data-fav-price="${item.priceNum}"
        data-fav-emoji="${esc(item.emoji)}"
        data-fav-image="${esc(item.image || '')}"
      >${faved ? '❤️' : '🤍'}</button>
      <div class="food-card-body">
        <div class="food-card-name">${esc(item.name)}</div>
        <div class="food-card-vendor">${esc(item.vendor)}</div>
        <div class="food-card-footer">
          <div class="food-card-rating"><span class="star">★</span> ${esc(item.rating)}</div>
          <div class="food-card-price">${esc(item.price)}</div>
        </div>
      </div>
      <button
        type="button"
        class="add-btn"
        aria-label="Add ${esc(item.name)} to cart"
        data-add-id="${esc(item.id)}"
        data-add-name="${esc(item.name)}"
        data-add-vendor="${esc(item.vendor)}"
        data-add-price="${item.priceNum}"
        data-add-emoji="${esc(item.emoji)}"
        data-add-image="${esc(item.image || '')}"
      >+</button>
    </div>
  `;
}

export function renderRestaurantCardHTML(r: Restaurant): string {
  const faved = isFavourite(r.id);
  return `
    <div class="rest-card" data-card-href="/restaurants/${esc(r.slug)}" style="position:relative;">
      <div class="rest-cover" style="background:${esc(r.cover)};position:relative;">
        ${renderMediaBoxHTML({
          image: r.coverImage,
          alt: r.alt,
          name: r.name,
          variant: 'cover',
          width: 600,
          height: 320,
        })}
        <div class="rest-card-logo-pos">${renderVendorBadgeHTML(r.name, 'card')}</div>
      </div>
      <button
        type="button"
        class="heart-btn ${faved ? 'is-faved' : ''}"
        aria-label="Save ${esc(r.name)} to favourites"
        data-fav-id="${esc(r.id)}"
        data-fav-type="restaurant"
        data-fav-name="${esc(r.name)}"
        data-fav-vendor="${esc(r.location)}"
        data-fav-price="0"
        data-fav-emoji="${esc(r.emoji)}"
        data-fav-image="${esc(r.coverImage)}"
      >${faved ? '❤️' : '🤍'}</button>
      <div class="rest-body">
        <div class="rest-name">${esc(r.name)}</div>
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
          <span class="star">★</span>
          <span style="font-weight:700;font-size:0.85rem;color:var(--cb-charcoal);">${esc(r.rating)}</span>
          <span style="font-size:0.75rem;color:#888;">(${r.reviews}) · ${esc(r.deliveryTime)}</span>
        </div>
        <div class="rest-meta">
          ${r.tags
            .map(
              (t, i) =>
                `<span class="rest-pill ${i === 1 ? 'gold' : i === 2 ? 'orange' : ''}">${esc(t)}</span>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderSupermarketLogoHTML(s: Supermarket): string {
  return `
    <a class="supermarket-card" href="/groceries/${esc(s.slug)}" title="${esc(s.name)}">
      <span class="supermarket-logo">
        <img
          src="${esc(s.logo)}"
          alt="${esc(s.name)} logo"
          width="84"
          height="84"
          loading="lazy"
          onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"
        />
        <span class="cb-mkt-fallback" style="display:none;">
          <img src="/assets/brand/crave-bowl-icon.png" alt="CraveBowl" width="32" height="32" loading="lazy" />
        </span>
      </span>
      <span class="supermarket-name">${esc(s.name)}</span>
    </a>
  `;
}

export function renderRecipeCardHTML(r: Recipe): string {
  const faved = isFavourite(r.id);
  return `
    <div class="food-card" data-card-href="/cook-it/${esc(r.slug)}">
      <div class="food-card-img-wrap">
        ${renderMediaBoxHTML({
          image: r.image,
          alt: r.alt,
          name: r.name,
          variant: 'square',
          width: 400,
          height: 400,
        })}
      </div>
      <button
        type="button"
        class="heart-btn ${faved ? 'is-faved' : ''}"
        aria-label="Save ${esc(r.name)} to favourites"
        data-fav-id="${esc(r.id)}"
        data-fav-type="recipe"
        data-fav-name="${esc(r.name)}"
        data-fav-vendor="Cook It Recipe"
        data-fav-price="${r.priceNum}"
        data-fav-emoji="${esc(r.emoji)}"
        data-fav-image="${esc(r.image)}"
      >${faved ? '❤️' : '🤍'}</button>
      <div class="food-card-body">
        <div class="food-card-name">${esc(r.name)}</div>
        <div class="food-card-vendor">⏱ ${esc(r.time)} · ${r.ingredients.length} ingredients delivered</div>
        <div class="food-card-footer">
          <div class="food-card-price">${esc(r.price)}</div>
        </div>
      </div>
      <button
        type="button"
        class="add-btn"
        aria-label="Add all ingredients for ${esc(r.name)} to cart"
        data-add-recipe="${esc(r.slug)}"
      >+</button>
    </div>
  `;
}

export function renderChefCardHTML(ch: Chef): string {
  const faved = isFavourite(ch.id);
  return `
    <div class="food-card" data-card-href="/chefs/${esc(ch.slug)}">
      <div class="food-card-img-wrap">
        ${renderMediaBoxHTML({
          image: ch.image,
          alt: ch.alt,
          name: ch.name,
          variant: 'chef',
          width: 400,
          height: 500,
        })}
      </div>
      <div style="position:absolute;top:10px;left:10px;background:var(--cb-green);color:var(--cb-cream);border-radius:9999px;padding:3px 10px;font-size:0.65rem;font-weight:700;z-index:2;">${esc(ch.badge)}</div>
      <button
        type="button"
        class="heart-btn ${faved ? 'is-faved' : ''}"
        aria-label="Save ${esc(ch.name)} to favourites"
        data-fav-id="${esc(ch.id)}"
        data-fav-type="chef"
        data-fav-name="${esc(ch.name)}"
        data-fav-vendor="${esc(ch.spec)}"
        data-fav-price="${ch.rateNum}"
        data-fav-emoji="${esc(ch.emoji)}"
        data-fav-image="${esc(ch.image)}"
      >${faved ? '❤️' : '🤍'}</button>
      <div class="food-card-body">
        <div class="food-card-name">${esc(ch.name)}</div>
        <div class="food-card-vendor">${esc(ch.spec)}</div>
        <div class="food-card-footer">
          <div class="food-card-rating"><span class="star">★</span> ${esc(ch.rating)}</div>
          <div class="food-card-price" style="background:var(--cb-orange);font-size:0.72rem;">${esc(ch.rate)}</div>
        </div>
      </div>
    </div>
  `;
}

export function renderTestimonialsHTML(): string {
  return testimonials
    .map(
      (t) => `
    <div class="testimonial-card">
      <div class="testi-stars">${'★'.repeat(t.stars)}</div>
      <p class="testi-text">${esc(t.text)}</p>
      <div class="testi-author">
        <div class="testi-avatar">${esc(t.emoji)}</div>
        <div>
          <div class="testi-name">${esc(t.name)}</div>
          <div class="testi-loc">📍 ${esc(t.loc)}</div>
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

export function renderCartItemThumbHTML(itemId: string, name: string, image?: string): string {
  const src = image || findItemImageById(itemId);
  if (src) {
    return `
      <div class="cb-cart-thumb">
        <img
          src="${esc(src)}"
          alt="${esc(name)}"
          width="44"
          height="44"
          loading="lazy"
          onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"
        />
        <span class="cb-cart-thumb-fallback" style="display:none;">
          <img src="/assets/brand/crave-bowl-icon.png" alt="CraveBowl" width="24" height="24" loading="lazy" />
        </span>
      </div>
    `;
  }
  return `
    <div class="cb-cart-thumb">
      <span class="cb-cart-thumb-fallback" style="display:flex;">
        <img src="/assets/brand/crave-bowl-icon.png" alt="CraveBowl" width="24" height="24" loading="lazy" />
      </span>
    </div>
  `;
}

export function renderCartDrawer(): void {
  const root = document.getElementById('cart-drawer-root');
  if (!root) return;
  const totals = getCartTotals();
  const isOpen = storeState.drawerOpen;

  root.innerHTML = `
    <div class="cb-drawer-backdrop ${isOpen ? 'open' : ''}" id="cart-backdrop" aria-hidden="${!isOpen}">
      <aside class="cb-drawer ${isOpen ? 'open' : ''}" role="dialog" aria-modal="true" aria-label="Your CraveBowl Cart">
        <div class="cb-drawer-header">
          <div>
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;font-size:1.25rem;color:var(--cb-green);">Your bowl (${totals.count})</h2>
            <p style="font-size:0.8rem;color:#777;">Delivering to ${esc(storeState.city)}</p>
          </div>
          <button type="button" class="cb-icon-close" id="cart-close-btn" aria-label="Close cart">✕</button>
        </div>

        <div class="cb-drawer-body">
          ${
            totals.groups.length === 0
              ? `
            <div style="text-align:center;padding:48px 16px;">
              <div style="display:flex;justify-content:center;margin-bottom:14px;">
                <img src="/assets/brand/crave-bowl-cart-mark.png" alt="CraveBowl" width="84" height="60" style="height:60px;width:auto;object-fit:contain;" />
              </div>
              <h3 style="font-weight:800;color:var(--cb-green);margin-bottom:8px;">Your bowl is empty</h3>
              <p style="color:#666;font-size:0.9rem;margin-bottom:20px;">Add meals, groceries, or Cook It ingredients to get started.</p>
              <button type="button" class="btn-primary" id="drawer-browse-btn">Browse restaurants</button>
            </div>
          `
              : totals.groups
                  .map(
                    (g) => `
            <div class="cb-vendor-group">
              <div class="cb-vendor-header">
                <span style="display:flex;align-items:center;gap:10px;min-width:0;">
                  ${renderVendorBadgeHTML(g.vendor, 'drawer')}
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(g.vendor)}</span>
                </span>
                <span>${formatNaira(g.groupSubtotal)}</span>
              </div>
              ${g.items
                .map(
                  (it) => `
                <div class="cb-cart-row">
                  ${renderCartItemThumbHTML(it.id, it.name, it.image)}
                  <div class="cb-cart-info">
                    <div class="cb-cart-title">${esc(it.name)}</div>
                    <div class="cb-cart-price">${formatNaira(it.unitPrice)} each</div>
                  </div>
                  <div class="cb-stepper">
                    <button type="button" class="cb-step-btn" data-qty-id="${esc(it.id)}" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
                    <span class="cb-step-val">${it.quantity}</span>
                    <button type="button" class="cb-step-btn" data-qty-id="${esc(it.id)}" data-qty-delta="1" aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="cb-remove-btn" data-remove-id="${esc(it.id)}" aria-label="Remove ${esc(it.name)}">🗑️</button>
                </div>
              `
                )
                .join('')}
            </div>
          `
                  )
                  .join('')
          }
        </div>

        ${
          totals.count > 0
            ? `
          <div class="cb-drawer-footer">
            <div class="cb-summary-line"><span>Subtotal</span><span>${formatNaira(totals.subtotal)}</span></div>
            <div class="cb-summary-line"><span>Delivery fee</span><span>${formatNaira(totals.deliveryFee)}</span></div>
            <div class="cb-summary-line cb-summary-total"><span>Total</span><span>${formatNaira(totals.total)}</span></div>
            <div style="display:flex;gap:10px;margin-top:12px;">
              <a href="/cart" class="btn-ghost" id="drawer-view-cart" style="flex:1;justify-content:center;padding:12px 16px;text-decoration:none;">View cart</a>
              <button type="button" class="btn-accent" id="drawer-checkout-btn" style="flex:1.4;justify-content:center;padding:12px 16px;">Checkout · ${formatNaira(totals.total)}</button>
            </div>
          </div>
        `
            : ''
        }
      </aside>
    </div>
  `;
}

export function renderNavbarAuth(): void {
  const container = document.getElementById('nav-auth-area');
  if (!container) return;
  const user = storeState.user;

  if (!user) {
    container.innerHTML = `<a href="/login" class="btn-primary cb-nav-signin" style="padding:10px 22px;font-size:0.875rem;text-decoration:none;">Sign in</a>`;
    return;
  }

  const displayName =
    storeState.profile?.displayName ||
    user.displayName ||
    user.email?.split('@')[0] ||
    'Account';
  const shortName = displayName.split(' ')[0].slice(0, 14);
  const initial = shortName.charAt(0).toUpperCase();

  container.innerHTML = `
    <div class="cb-user-menu-wrap">
      <button type="button" class="btn-primary cb-user-trigger" id="user-menu-btn" aria-expanded="${storeState.userMenuOpen}" aria-haspopup="menu">
        <span class="cb-avatar-dot">${esc(initial)}</span>
        <span class="cb-user-name-label">${esc(shortName)}</span>
        <span style="font-size:0.7rem;opacity:0.8;">▾</span>
      </button>
      <div class="cb-user-dropdown ${storeState.userMenuOpen ? 'open' : ''}" role="menu">
        <div style="padding:10px 14px;border-bottom:1px solid #eee;">
          <div style="font-weight:700;font-size:0.85rem;color:var(--cb-charcoal);">${esc(displayName)}</div>
          <div style="font-size:0.75rem;color:#777;overflow:hidden;text-overflow:ellipsis;">${esc(user.email || '')}</div>
        </div>
        <a href="/account" class="cb-dropdown-item" role="menuitem">👤 Account</a>
        <a href="/account?tab=orders" class="cb-dropdown-item" role="menuitem">📦 Orders</a>
        <a href="/account?tab=favourites" class="cb-dropdown-item" role="menuitem">❤️ Favourites</a>
        <button type="button" class="cb-dropdown-item cb-dropdown-logout" id="nav-logout-btn" role="menuitem">🚪 Log out</button>
      </div>
    </div>
  `;
}

export function renderCityUI(): void {
  const label = document.getElementById('loc-city-label');
  if (label) label.textContent = storeState.city;
  const popCity = document.getElementById('popular-city-label');
  if (popCity) popCity.textContent = `${storeState.city.split(',')[0]} · Updated just now`;
}

export function openCityModal(): void {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  modalRoot.innerHTML = `
    <div class="cb-modal-backdrop open" id="cb-modal-backdrop">
      <div class="cb-modal" role="dialog" aria-modal="true" aria-label="Choose delivery city">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h3 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.25rem;">📍 Choose your city</h3>
          <button type="button" class="cb-icon-close" id="cb-modal-close" aria-label="Close">✕</button>
        </div>
        <p style="font-size:0.875rem;color:#666;margin-bottom:16px;">Select where you want your CraveBowl order delivered.</p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${CITIES.map(
            (city) => `
            <button type="button" class="cb-city-choice ${storeState.city === city ? 'active' : ''}" data-pick-city="${esc(city)}">
              <span>📍 ${esc(city)}</span>
              <span>${storeState.city === city ? '✓ Active' : 'Select'}</span>
            </button>
          `
          ).join('')}
        </div>
      </div>
    </div>
  `;
}

export function openPwaModal(deferredPrompt: BeforeInstallPromptEvent | null): void {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    return;
  }
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  modalRoot.innerHTML = `
    <div class="cb-modal-backdrop open" id="cb-modal-backdrop">
      <div class="cb-modal" role="dialog" aria-modal="true" aria-label="Install CraveBowl App">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.25rem;">📱 Install CraveBowl</h3>
          <button type="button" class="cb-icon-close" id="cb-modal-close" aria-label="Close">✕</button>
        </div>
        <p style="font-size:0.9rem;color:#555;line-height:1.6;margin-bottom:14px;">Add CraveBowl to your phone or desktop for one-tap ordering:</p>
        <ul style="padding-left:18px;font-size:0.875rem;color:var(--cb-charcoal);line-height:1.7;margin-bottom:18px;">
          <li><strong>iPhone / Safari:</strong> Tap the Share icon, then choose <em>Add to Home Screen</em>.</li>
          <li><strong>Android / Chrome:</strong> Open the browser menu (⋮) and tap <em>Install app</em> or <em>Add to Home screen</em>.</li>
          <li><strong>Desktop Chrome / Edge:</strong> Click the install icon in the right side of the address bar.</li>
        </ul>
        <button type="button" class="btn-primary" id="cb-modal-close-ok" style="width:100%;justify-content:center;">Got it</button>
      </div>
    </div>
  `;
}

export function closeModal(): void {
  const modalRoot = document.getElementById('modal-root');
  if (modalRoot) modalRoot.innerHTML = '';
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export function wireGlobalDelegatedActions(
  recipesList: Recipe[],
  onFavouriteChanged?: () => void
): void {
  document.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    // Close user menu if clicking outside
    if (!target.closest('.cb-user-menu-wrap') && storeState.userMenuOpen) {
      setUserMenuOpen(false);
    }

    // Add single item to cart
    const addBtn = target.closest('[data-add-id]') as HTMLElement | null;
    if (addBtn) {
      e.stopPropagation();
      const id = addBtn.dataset.addId!;
      const name = addBtn.dataset.addName!;
      const vendor = addBtn.dataset.addVendor!;
      const unitPrice = Number(addBtn.dataset.addPrice || 0);
      const emoji = addBtn.dataset.addEmoji || '🍲';
      const image = addBtn.dataset.addImage || findItemImageById(id);
      addToCart({ id, name, vendor, unitPrice, emoji, image }, 1);
      pulseCartBadge();
      showToast(`✅ ${name} added to cart!`);
      return;
    }

    // Add all recipe ingredients to cart
    const addRecipeBtn = target.closest('[data-add-recipe]') as HTMLElement | null;
    if (addRecipeBtn) {
      e.stopPropagation();
      const slug = addRecipeBtn.dataset.addRecipe!;
      const recipe = recipesList.find((r) => r.slug === slug);
      if (recipe) {
        const count = addRecipeIngredientsToCart(recipe);
        pulseCartBadge();
        showToast(`✅ Added all ${count} ingredients for ${recipe.name}!`);
      }
      return;
    }

    // Toggle favourite
    const favBtn = target.closest('[data-fav-id]') as HTMLElement | null;
    if (favBtn) {
      e.stopPropagation();
      const id = favBtn.dataset.favId!;
      const added = await toggleFavourite({
        itemId: id,
        itemType: (favBtn.dataset.favType as 'food') || 'food',
        name: favBtn.dataset.favName!,
        vendor: favBtn.dataset.favVendor!,
        price: Number(favBtn.dataset.favPrice || 0),
        emoji: favBtn.dataset.favEmoji || '🍲',
        image: favBtn.dataset.favImage || findItemImageById(id),
      });
      favBtn.textContent = added ? '❤️' : '🤍';
      favBtn.classList.toggle('is-faved', added);
      showToast(added ? '❤️ Saved to favourites!' : 'Removed from favourites');
      onFavouriteChanged?.();
      return;
    }

    // Cart drawer quantity / remove
    const qtyBtn = target.closest('[data-qty-id]') as HTMLElement | null;
    if (qtyBtn) {
      updateCartQty(qtyBtn.dataset.qtyId!, Number(qtyBtn.dataset.qtyDelta || 0));
      return;
    }
    const remBtn = target.closest('[data-remove-id]') as HTMLElement | null;
    if (remBtn) {
      removeCartItem(remBtn.dataset.removeId!);
      showToast('Item removed from cart');
      return;
    }

    // Drawer controls
    if (target.id === 'cart-close-btn' || target.id === 'cart-backdrop') {
      setDrawerOpen(false);
      return;
    }
    if (target.id === 'drawer-browse-btn') {
      setDrawerOpen(false);
      navigate('/restaurants');
      return;
    }
    if (target.id === 'drawer-view-cart') {
      setDrawerOpen(false);
      return;
    }
    if (target.id === 'drawer-checkout-btn') {
      setDrawerOpen(false);
      navigate('/checkout');
      return;
    }

    // User dropdown toggle & logout
    if (target.closest('#user-menu-btn')) {
      setUserMenuOpen(!storeState.userMenuOpen);
      return;
    }
    if (target.closest('#nav-logout-btn')) {
      setUserMenuOpen(false);
      await logOutUser();
      showToast('Signed out successfully');
      navigate('/');
      return;
    }

    // Modal controls
    if (
      target.id === 'cb-modal-close' ||
      target.id === 'cb-modal-close-ok' ||
      target.id === 'cb-modal-backdrop'
    ) {
      closeModal();
      return;
    }
    const cityBtn = target.closest('[data-pick-city]') as HTMLElement | null;
    if (cityBtn) {
      const city = cityBtn.dataset.pickCity!;
      setCity(city);
      renderCityUI();
      closeModal();
      showToast(`📍 Delivery city set to ${city}`);
      return;
    }

    // Clickable card navigation
    const card = target.closest('[data-card-href]') as HTMLElement | null;
    if (card && card.dataset.cardHref) {
      navigate(card.dataset.cardHref);
    }
  });
}
