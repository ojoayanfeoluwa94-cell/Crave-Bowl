import {
  type Chef,
  type Recipe,
  chefs,
  faqs,
  foods,
  formatNaira,
  groceries,
  recipes,
  restaurants,
  supermarkets,
} from './data';
import {
  mapAuthError,
  resendVerificationEmail,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from './firebase';
import {
  esc,
  findItemImageById,
  renderCartItemThumbHTML,
  renderChefCardHTML,
  renderFoodCardHTML,
  renderMediaBoxHTML,
  renderRecipeCardHTML,
  renderRestaurantCardHTML,
  renderSupermarketLogoHTML,
  renderTestimonialsHTML,
  renderVendorBadgeHTML,
  showToast,
} from './components';
import { type RouteMatch, navigate } from './router';
import {
  CITIES,
  addRecipeIngredientsToCart,
  addSavedAddress,
  addToCart,
  cancelOrder,
  clearCart,
  getCartTotals,
  isFavourite,
  placeOrder,
  removeCartItem,
  removeSavedAddress,
  storeState,
  submitChefBooking,
  toggleFavourite,
  updateCartQty,
  updateProfileInfo,
  getOrderById,
} from './store';

function setPageTitle(title: string): void {
  document.title = `${title} — CraveBowl`;
}

function pageHeader(title: string, subtitle: string, eyebrow?: string): string {
  return `
    <section class="cb-page-hero">
      <div class="container">
        ${eyebrow ? `<div class="hero-eyebrow" style="margin-bottom:14px;">${esc(eyebrow)}</div>` : ''}
        <h1 class="cb-page-title">${esc(title)}</h1>
        <p class="cb-page-sub">${esc(subtitle)}</p>
      </div>
    </section>
  `;
}

export function hydrateHomeView(): void {
  renderHomeFoodCards('all');
  const grocContainer = document.getElementById('grocery-cards');
  if (grocContainer) {
    grocContainer.innerHTML = groceries.map((g) => renderFoodCardHTML(g, 'grocery')).join('');
  }
  const restContainer = document.getElementById('rest-cards');
  if (restContainer) {
    restContainer.innerHTML = restaurants.map(renderRestaurantCardHTML).join('');
  }
  const supContainer = document.getElementById('supermarket-logos');
  if (supContainer) {
    supContainer.innerHTML = supermarkets.map(renderSupermarketLogoHTML).join('');
  }
  const recContainer = document.getElementById('recipe-cards');
  if (recContainer) {
    recContainer.innerHTML = recipes.slice(1).map(renderRecipeCardHTML).join('');
  }
  const chefContainer = document.getElementById('chef-cards');
  if (chefContainer) {
    chefContainer.innerHTML = chefs.map(renderChefCardHTML).join('');
  }
  const testContainer = document.getElementById('testimonials');
  if (testContainer) {
    testContainer.innerHTML = renderTestimonialsHTML();
  }
}

export function renderHomeFoodCards(cat: string): void {
  const c = document.getElementById('food-cards');
  if (!c) return;
  const filtered = cat === 'all' ? foods : foods.filter((f) => f.cat === cat);
  c.innerHTML = (filtered.length ? filtered : foods)
    .map((f) => renderFoodCardHTML(f, 'food'))
    .join('');
}

export async function renderPage(match: RouteMatch): Promise<void> {
  const homeView = document.getElementById('home-view');
  const pageView = document.getElementById('page-view');
  if (!homeView || !pageView) return;

  if (match.name === 'home') {
    document.title = 'CraveBowl — Making good food easy to crave and enjoy';
    homeView.style.display = 'block';
    pageView.style.display = 'none';
    pageView.innerHTML = '';
    hydrateHomeView();
    return;
  }

  homeView.style.display = 'none';
  pageView.style.display = 'block';

  switch (match.name) {
    case 'restaurants':
      setPageTitle('Restaurants & Kitchens');
      renderRestaurantsPage(pageView, match);
      break;
    case 'restaurant-detail':
      renderRestaurantDetailPage(pageView, match.params.slug);
      break;
    case 'groceries':
      setPageTitle('Groceries & Supermarkets');
      renderGroceriesPage(pageView, match);
      break;
    case 'supermarket-detail':
      renderSupermarketDetailPage(pageView, match.params.slug);
      break;
    case 'cook-it':
      setPageTitle('Cook It Yourself');
      renderCookItPage(pageView);
      break;
    case 'recipe-detail':
      renderRecipeDetailPage(pageView, match.params.slug);
      break;
    case 'chefs':
      setPageTitle('Hire a Chef');
      renderChefsPage(pageView, match);
      break;
    case 'chef-detail':
      renderChefDetailPage(pageView, match.params.slug);
      break;
    case 'how-it-works':
      setPageTitle('How It Works');
      renderHowItWorksPage(pageView);
      break;
    case 'about':
      setPageTitle('About CraveBowl');
      renderAboutPage(pageView);
      break;
    case 'contact':
      setPageTitle('Contact & Support');
      renderContactPage(pageView, match);
      break;
    case 'partner':
      setPageTitle('Become a Partner');
      renderPartnerPage(pageView);
      break;
    case 'cart':
      setPageTitle('Your Cart');
      renderCartPage(pageView);
      break;
    case 'checkout':
      setPageTitle('Checkout');
      renderCheckoutPage(pageView);
      break;
    case 'order-detail':
      setPageTitle(`Order ${match.params.id}`);
      await renderOrderConfirmationPage(pageView, match.params.id);
      break;
    case 'search':
      setPageTitle('Search');
      renderSearchPage(pageView, match);
      break;
    case 'login':
      setPageTitle('Sign In');
      renderLoginPage(pageView, match);
      break;
    case 'signup':
      setPageTitle('Create Account');
      renderSignupPage(pageView, match);
      break;
    case 'account':
      setPageTitle('My Account');
      renderAccountPage(pageView, match);
      break;
    case 'faq':
      setPageTitle('FAQ & Refunds');
      renderFaqPage(pageView);
      break;
    case 'terms':
      setPageTitle('Terms of Service');
      renderLegalPage(pageView, 'terms');
      break;
    case 'privacy':
      setPageTitle('Privacy Policy');
      renderLegalPage(pageView, 'privacy');
      break;
    default:
      setPageTitle('Page Not Found');
      renderNotFoundPage(pageView);
      break;
  }
}

function renderRestaurantsPage(root: HTMLElement, match: RouteMatch): void {
  const expressOnly = match.query.get('express') === '1';
  const activeCat = match.query.get('cat') || 'all';
  const filteredRestaurants = expressOnly ? restaurants.filter((r) => r.express) : restaurants;
  const filteredFoods = activeCat === 'all' ? foods : foods.filter((f) => f.cat === activeCat);

  root.innerHTML = `
    ${pageHeader(
      expressOnly ? '⚡ Crave Express Kitchens' : 'Restaurants & Kitchens',
      expressOnly
        ? 'Nearest kitchens delivering hot meals in under 30 minutes.'
        : 'Hot Nigerian classics, grills, soups, and combos delivered fast.',
      expressOnly ? '⚡ Express · Under 30 mins' : `📍 ${storeState.city}`
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:24px;">
          <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.5rem;">
            ${filteredRestaurants.length} kitchens open now
          </h2>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="/restaurants" class="cat-chip ${!expressOnly ? 'active' : ''}" style="text-decoration:none;">All kitchens</a>
            <a href="/restaurants?express=1" class="cat-chip ${expressOnly ? 'active' : ''}" style="text-decoration:none;">⚡ Express (&lt;30 min)</a>
          </div>
        </div>
        <div class="restaurant-row">
          ${filteredRestaurants.map(renderRestaurantCardHTML).join('')}
        </div>

        <div style="margin-top:56px;">
          <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.5rem;margin-bottom:18px;">Popular dishes</h2>
          <div class="cat-chips">
            <a href="/restaurants${expressOnly ? '?express=1' : ''}" class="cat-chip ${activeCat === 'all' ? 'active' : ''}" style="text-decoration:none;">All</a>
            <a href="/restaurants?cat=combo" class="cat-chip ${activeCat === 'combo' ? 'active' : ''}" style="text-decoration:none;">🍱 Combo</a>
            <a href="/restaurants?cat=rice" class="cat-chip ${activeCat === 'rice' ? 'active' : ''}" style="text-decoration:none;">🍚 Rice dishes</a>
            <a href="/restaurants?cat=soup" class="cat-chip ${activeCat === 'soup' ? 'active' : ''}" style="text-decoration:none;">🍲 Soups & stews</a>
            <a href="/restaurants?cat=grill" class="cat-chip ${activeCat === 'grill' ? 'active' : ''}" style="text-decoration:none;">🔥 Grill & suya</a>
            <a href="/restaurants?cat=snacks" class="cat-chip ${activeCat === 'snacks' ? 'active' : ''}" style="text-decoration:none;">🥪 Snacks</a>
          </div>
          <div class="cards-row">
            ${filteredFoods.map((f) => renderFoodCardHTML(f, 'food')).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderRestaurantDetailPage(root: HTMLElement, slug: string): void {
  const rest = restaurants.find((r) => r.slug === slug);
  if (!rest) {
    setPageTitle('Restaurant Not Found');
    renderNotFoundPage(root);
    return;
  }
  setPageTitle(rest.name);
  const faved = isFavourite(rest.id);
  root.innerHTML = `
    <section class="cb-page-hero cb-page-hero--cover">
      <div class="container">
        <a href="/restaurants" class="cb-back-link">← All restaurants</a>
        <div class="cb-detail-hero">
          <div class="cb-detail-cover-wrap">
            ${renderMediaBoxHTML({
              image: rest.coverImage,
              alt: rest.alt,
              name: rest.name,
              variant: 'cover',
              width: 320,
              height: 200,
            })}
            <div class="cb-detail-cover-logo">${renderVendorBadgeHTML(rest.name, 'hero')}</div>
          </div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <h1 class="cb-page-title" style="margin-bottom:0;">${esc(rest.name)}</h1>
              <button
                type="button"
                class="heart-btn"
                style="position:static;"
                aria-label="Save ${esc(rest.name)} to favourites"
                data-fav-id="${esc(rest.id)}"
                data-fav-type="restaurant"
                data-fav-name="${esc(rest.name)}"
                data-fav-vendor="${esc(rest.location)}"
                data-fav-price="0"
                data-fav-emoji="${esc(rest.emoji)}"
                data-fav-image="${esc(rest.coverImage)}"
              >${faved ? '❤️' : '🤍'}</button>
            </div>
            <p class="cb-page-sub" style="margin-top:8px;">${esc(rest.description)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <span class="rest-pill">★ ${esc(rest.rating)} (${rest.reviews} reviews)</span>
              <span class="rest-pill gold">🕒 ${esc(rest.deliveryTime)}</span>
              <span class="rest-pill orange">📍 ${esc(rest.location)}</span>
              ${rest.express ? '<span class="express-badge">⚡ Express</span>' : ''}
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.5rem;margin-bottom:20px;">Menu</h2>
        <div class="cards-row">
          ${rest.menu
            .map((m) =>
              renderFoodCardHTML(
                {
                  id: m.id,
                  name: m.name,
                  vendor: rest.name,
                  vendorSlug: rest.slug,
                  price: formatNaira(m.priceNum),
                  priceNum: m.priceNum,
                  emoji: m.emoji,
                  image: m.image,
                  alt: m.alt || m.name,
                  rating: rest.rating,
                },
                'food'
              )
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderGroceriesPage(root: HTMLElement, match: RouteMatch): void {
  const activeCat = match.query.get('cat') || 'all';
  const allItems = supermarkets.flatMap((s) => s.items);
  const filtered = activeCat === 'all' ? allItems : allItems.filter((i) => i.cat === activeCat);

  root.innerHTML = `
    ${pageHeader(
      'Supermarkets & Markets',
      'Fresh produce, grains, proteins, and pantry staples delivered same day.',
      '🛒 Groceries'
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.4rem;margin-bottom:16px;">Partner supermarkets</h2>
        <div class="supermarket-row" style="margin-bottom:36px;">
          ${supermarkets.map(renderSupermarketLogoHTML).join('')}
        </div>

        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.4rem;margin-bottom:16px;">Shop groceries</h2>
        <div class="cat-chips">
          <a href="/groceries" class="cat-chip ${activeCat === 'all' ? 'active' : ''}" style="text-decoration:none;">All</a>
          <a href="/groceries?cat=produce" class="cat-chip ${activeCat === 'produce' ? 'active' : ''}" style="text-decoration:none;">🍅 Produce</a>
          <a href="/groceries?cat=grains" class="cat-chip ${activeCat === 'grains' ? 'active' : ''}" style="text-decoration:none;">🌾 Grains</a>
          <a href="/groceries?cat=protein" class="cat-chip ${activeCat === 'protein' ? 'active' : ''}" style="text-decoration:none;">🍗 Protein</a>
          <a href="/groceries?cat=pantry" class="cat-chip ${activeCat === 'pantry' ? 'active' : ''}" style="text-decoration:none;">🫙 Pantry</a>
        </div>
        <div class="cards-row">
          ${filtered.map((g) => renderFoodCardHTML(g, 'grocery')).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderSupermarketDetailPage(root: HTMLElement, slug: string): void {
  const mkt = supermarkets.find((s) => s.slug === slug);
  if (!mkt) {
    setPageTitle('Supermarket Not Found');
    renderNotFoundPage(root);
    return;
  }
  setPageTitle(mkt.name);
  root.innerHTML = `
    <section class="cb-page-hero">
      <div class="container">
        <a href="/groceries" class="cb-back-link">← All supermarkets</a>
        <div class="cb-detail-hero">
          <div class="supermarket-logo" style="cursor:default;flex-shrink:0;">
            <img src="${esc(mkt.logo)}" alt="${esc(mkt.name)} logo" width="84" height="84" />
          </div>
          <div>
            <h1 class="cb-page-title">${esc(mkt.name)}</h1>
            <p class="cb-page-sub">${esc(mkt.tagline)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
              <span class="rest-pill">★ ${esc(mkt.rating)}</span>
              <span class="rest-pill gold">🕒 ${esc(mkt.deliveryTime)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.4rem;margin-bottom:20px;">Available items</h2>
        <div class="cards-row">
          ${mkt.items.map((g) => renderFoodCardHTML(g, 'grocery')).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderCookItPage(root: HTMLElement): void {
  const spotlight = recipes[0];
  root.innerHTML = `
    ${pageHeader(
      'Cook It Yourself',
      'Pick a recipe and we deliver every measured fresh ingredient straight from the market.',
      '🥘 Recipes + Ingredients'
    )}
    <section class="section-gold" style="padding-top:48px;">
      <div class="container">
        <div class="cookit-card">
          <div class="cookit-left">
            <div class="recipe-tag">${esc(spotlight.tag)}</div>
            <h3>${esc(spotlight.name)}</h3>
            <p class="meta">
              <span>⏱ ${esc(spotlight.time)}</span>
              <span>👥 ${spotlight.servings} servings</span>
              <span>📦 ${spotlight.ingredients.length} ingredients</span>
            </p>
            <p style="color:#555;font-size:0.875rem;line-height:1.6;">${esc(spotlight.description)}</p>
            <div class="ingredient-list">
              ${spotlight.ingredients
                .slice(0, 6)
                .map((ing) => `<div class="ingredient-chip">${esc(ing.emoji)} ${esc(ing.name)}</div>`)
                .join('')}
              <a href="/cook-it/${esc(spotlight.slug)}" class="ingredient-chip" style="text-decoration:none;font-weight:700;color:var(--cb-green);">+${spotlight.ingredients.length - 6} more</a>
            </div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;">
              <button type="button" class="btn-primary" data-add-recipe="${esc(spotlight.slug)}">Add all to cart · ${esc(spotlight.price)}</button>
              <a href="/cook-it/${esc(spotlight.slug)}" class="btn-ghost" style="text-decoration:none;">View full recipe</a>
              <a href="/chefs" class="btn-ghost" style="text-decoration:none;">Or hire a chef</a>
            </div>
          </div>
          <div class="cookit-right">
            <img
              src="${esc(spotlight.image)}"
              alt="${esc(spotlight.alt)}"
              width="600"
              height="440"
              loading="lazy"
              class="cb-spotlight-photo"
              onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"
            />
            <div class="cb-img-fallback cb-img-fallback--cover" style="display:none;">
              <img src="/assets/brand/crave-bowl-icon.png" alt="CraveBowl" width="44" height="44" loading="lazy" />
              <span class="cb-fallback-name">${esc(spotlight.name)}</span>
            </div>
          </div>
        </div>

        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.5rem;margin:40px 0 20px;">All Cook It recipes</h2>
        <div class="cards-row">
          ${recipes.map(renderRecipeCardHTML).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderRecipeDetailPage(root: HTMLElement, slug: string): void {
  const recipe = recipes.find((r) => r.slug === slug);
  if (!recipe) {
    setPageTitle('Recipe Not Found');
    renderNotFoundPage(root);
    return;
  }
  setPageTitle(recipe.name);
  const faved = isFavourite(recipe.id);
  root.innerHTML = `
    <section class="cb-page-hero">
      <div class="container">
        <a href="/cook-it" class="cb-back-link">← All recipes</a>
        <div class="cb-detail-hero">
          <div class="cb-detail-badge cb-detail-badge--photo">
            ${renderMediaBoxHTML({
              image: recipe.image,
              alt: recipe.alt,
              name: recipe.name,
              variant: 'square',
              width: 120,
              height: 120,
            })}
          </div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <h1 class="cb-page-title" style="margin-bottom:0;">${esc(recipe.name)}</h1>
              <button
                type="button"
                class="heart-btn"
                style="position:static;"
                aria-label="Save ${esc(recipe.name)} to favourites"
                data-fav-id="${esc(recipe.id)}"
                data-fav-type="recipe"
                data-fav-name="${esc(recipe.name)}"
                data-fav-vendor="Cook It Recipe"
                data-fav-price="${recipe.priceNum}"
                data-fav-emoji="${esc(recipe.emoji)}"
                data-fav-image="${esc(recipe.image)}"
              >${faved ? '❤️' : '🤍'}</button>
            </div>
            <p class="cb-page-sub" style="margin-top:8px;">${esc(recipe.description)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <span class="rest-pill">⏱ ${esc(recipe.time)}</span>
              <span class="rest-pill gold">👥 ${recipe.servings} servings</span>
              <span class="rest-pill orange">📦 ${recipe.ingredients.length} ingredients · ${esc(recipe.price)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-two-col">
          <div class="cb-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
              <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;">Ingredients (${recipe.ingredients.length})</h2>
              <button type="button" class="btn-primary" style="padding:10px 20px;font-size:0.875rem;" data-add-recipe="${esc(recipe.slug)}">
                Add all to cart · ${esc(recipe.price)}
              </button>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${recipe.ingredients
                .map(
                  (ing) => `
                <div class="cb-ing-row">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <span style="font-size:1.4rem;">${esc(ing.emoji)}</span>
                    <div>
                      <div style="font-weight:700;font-size:0.9rem;">${esc(ing.name)}</div>
                      <div style="font-size:0.78rem;color:#777;">${esc(ing.unit)} · ${formatNaira(ing.priceNum)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="btn-ghost"
                    style="padding:6px 14px;font-size:0.8rem;"
                    data-add-id="${esc(ing.id)}"
                    data-add-name="${esc(ing.name)} (${esc(ing.unit)})"
                    data-add-vendor="Cook It · ${esc(recipe.name)}"
                    data-add-price="${ing.priceNum}"
                    data-add-emoji="${esc(ing.emoji)}"
                    data-add-image="${esc(recipe.image)}"
                  >+ Add</button>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="cb-panel">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:16px;">Cooking steps</h2>
            <ol style="padding-left:20px;display:flex;flex-direction:column;gap:14px;color:var(--cb-charcoal);line-height:1.65;">
              ${recipe.steps.map((st) => `<li>${esc(st)}</li>`).join('')}
            </ol>
            <div style="margin-top:24px;padding-top:20px;border-top:1px solid #eee;display:flex;gap:12px;flex-wrap:wrap;">
              <button type="button" class="btn-accent" data-add-recipe="${esc(recipe.slug)}">Add all ingredients · ${esc(recipe.price)}</button>
              <a href="/chefs" class="btn-ghost" style="text-decoration:none;">Hire a chef instead</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderChefsPage(root: HTMLElement, match: RouteMatch): void {
  const mode = match.query.get('mode') === 'in-house' ? 'in-house' : 'event';
  root.innerHTML = `
    ${pageHeader(
      'Hire a Private or In-House Chef',
      'Book a verified chef for your celebration, dinner party, or weekly home meal prep.',
      `👨‍🍳 ${chefs.length} verified chefs available`
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cards-row" style="margin-bottom:48px;">
          ${chefs.map(renderChefCardHTML).join('')}
        </div>

        <div class="cb-panel" id="chef-booking-panel" style="max-width:720px;margin:0 auto;">
          <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.5rem;margin-bottom:6px;">Quick Chef Booking Request</h2>
          <p style="color:#666;font-size:0.9rem;margin-bottom:20px;">Choose your chef, preferred date, and service type. We confirm availability within 2 hours.</p>
          ${renderChefBookingFormHTML(chefs[0], mode, true)}
        </div>
      </div>
    </section>
  `;
  wireChefBookingForm(root);
}

function renderChefDetailPage(root: HTMLElement, slug: string): void {
  const chef = chefs.find((c) => c.slug === slug);
  if (!chef) {
    setPageTitle('Chef Not Found');
    renderNotFoundPage(root);
    return;
  }
  setPageTitle(chef.name);
  const faved = isFavourite(chef.id);
  root.innerHTML = `
    <section class="cb-page-hero">
      <div class="container">
        <a href="/chefs" class="cb-back-link">← All chefs</a>
        <div class="cb-detail-hero">
          <div class="cb-detail-badge cb-detail-badge--chef">
            ${renderMediaBoxHTML({
              image: chef.image,
              alt: chef.alt,
              name: chef.name,
              variant: 'chef',
              width: 120,
              height: 150,
            })}
          </div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <h1 class="cb-page-title" style="margin-bottom:0;">${esc(chef.name)}</h1>
              <button
                type="button"
                class="heart-btn"
                style="position:static;"
                aria-label="Save ${esc(chef.name)} to favourites"
                data-fav-id="${esc(chef.id)}"
                data-fav-type="chef"
                data-fav-name="${esc(chef.name)}"
                data-fav-vendor="${esc(chef.spec)}"
                data-fav-price="${chef.rateNum}"
                data-fav-emoji="${esc(chef.emoji)}"
                data-fav-image="${esc(chef.image)}"
              >${faved ? '❤️' : '🤍'}</button>
            </div>
            <p class="cb-page-sub" style="margin-top:8px;">${esc(chef.bio)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <span class="rest-pill">★ ${esc(chef.rating)}</span>
              <span class="rest-pill gold">${esc(chef.badge)}</span>
              <span class="rest-pill orange">${esc(chef.rate)}</span>
              <span class="rest-pill">📍 ${esc(chef.location)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-two-col">
          <div class="cb-panel">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:14px;">Specialties & Experience</h2>
            <p style="font-size:0.9rem;color:#555;margin-bottom:14px;"><strong>Experience:</strong> ${esc(chef.experience)}</p>
            <p style="font-size:0.9rem;color:#555;margin-bottom:16px;"><strong>Cuisine focus:</strong> ${esc(chef.spec)}</p>
            <h3 style="font-weight:800;font-size:1rem;color:var(--cb-green);margin-bottom:10px;">Signature dishes</h3>
            <div class="ingredient-list">
              ${chef.signatureDishes.map((d) => `<span class="ingredient-chip">🍽️ ${esc(d)}</span>`).join('')}
            </div>
          </div>

          <div class="cb-panel">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:14px;">Book ${esc(chef.name)}</h2>
            ${renderChefBookingFormHTML(chef, 'event', false)}
          </div>
        </div>
      </div>
    </section>
  `;
  wireChefBookingForm(root);
}

function renderChefBookingFormHTML(
  defaultChef: Chef,
  defaultMode: 'event' | 'in-house',
  allowChefPick: boolean
): string {
  const minDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return `
    <form id="chef-booking-form" class="cb-form" novalidate>
      ${
        allowChefPick
          ? `
        <div class="cb-field">
          <label for="bk-chef">Select Chef</label>
          <select id="bk-chef" name="chefSlug">
            ${chefs.map((c) => `<option value="${esc(c.slug)}" ${c.slug === defaultChef.slug ? 'selected' : ''}>${esc(c.name)} (${esc(c.rate)})</option>`).join('')}
          </select>
        </div>
      `
          : `<input type="hidden" name="chefSlug" value="${esc(defaultChef.slug)}" />`
      }
      <div class="cb-form-row">
        <div class="cb-field">
          <label for="bk-type">Booking type</label>
          <select id="bk-type" name="bookingType">
            <option value="event" ${defaultMode === 'event' ? 'selected' : ''}>Private Event</option>
            <option value="in-house" ${defaultMode === 'in-house' ? 'selected' : ''}>In-house Weekly Chef</option>
          </select>
        </div>
        <div class="cb-field">
          <label for="bk-date">Preferred date</label>
          <input id="bk-date" name="eventDate" type="date" min="${minDate}" value="${minDate}" required />
        </div>
      </div>
      <div class="cb-form-row">
        <div class="cb-field">
          <label for="bk-guests">Estimated guests / household size</label>
          <input id="bk-guests" name="guests" type="number" min="1" max="500" value="10" required />
        </div>
        <div class="cb-field">
          <label for="bk-phone">Phone number</label>
          <input id="bk-phone" name="phone" type="tel" placeholder="+234 800 000 0000" required />
        </div>
      </div>
      <div class="cb-field">
        <label for="bk-address">Event or home address</label>
        <input id="bk-address" name="address" type="text" placeholder="Street address, area, city" required />
      </div>
      <div class="cb-field">
        <label for="bk-notes">Menu notes or dietary preferences (optional)</label>
        <textarea id="bk-notes" name="notes" rows="3" placeholder="e.g. Party jollof, beef suya, no shellfish"></textarea>
      </div>
      <div class="cb-form-error" id="bk-error" role="alert"></div>
      <div class="cb-form-success" id="bk-success" role="status"></div>
      <button type="submit" class="btn-primary" id="bk-submit">Confirm booking request</button>
    </form>
  `;
}

function wireChefBookingForm(root: HTMLElement): void {
  const form = root.querySelector('#chef-booking-form') as HTMLFormElement | null;
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = form.querySelector('#bk-error') as HTMLElement;
    const okEl = form.querySelector('#bk-success') as HTMLElement;
    const btn = form.querySelector('#bk-submit') as HTMLButtonElement;
    errEl.textContent = '';
    okEl.textContent = '';

    const fd = new FormData(form);
    const chefSlug = String(fd.get('chefSlug') || '');
    const bookingType = String(fd.get('bookingType') || 'event') as 'event' | 'in-house';
    const eventDate = String(fd.get('eventDate') || '').trim();
    const guests = Number(fd.get('guests') || 0);
    const phone = String(fd.get('phone') || '').trim();
    const address = String(fd.get('address') || '').trim();
    const notes = String(fd.get('notes') || '').trim();

    if (!eventDate) {
      errEl.textContent = 'Please select a preferred date.';
      return;
    }
    if (!Number.isFinite(guests) || guests < 1) {
      errEl.textContent = 'Please enter at least 1 guest.';
      return;
    }
    if (phone.length < 7) {
      errEl.textContent = 'Please enter a valid phone number.';
      return;
    }
    if (address.length < 4) {
      errEl.textContent = 'Please enter your delivery/event address.';
      return;
    }

    const chef = chefs.find((c) => c.slug === chefSlug) || chefs[0];
    btn.disabled = true;
    btn.textContent = 'Submitting…';
    try {
      const booking = await submitChefBooking({
        chefSlug: chef.slug,
        chefName: chef.name,
        bookingType,
        eventDate,
        guests,
        address,
        phone,
        notes,
      });
      okEl.innerHTML = `✅ Booking request <strong>${esc(booking.bookingRef)}</strong> sent for <strong>${esc(chef.name)}</strong> on ${esc(eventDate)}. Our chef concierge will reach out on ${esc(phone)}.`;
      showToast(`👨‍🍳 Booking ${booking.bookingRef} confirmed!`);
      form.reset();
    } catch {
      errEl.textContent = 'Could not submit booking right now. Please try again.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Confirm booking request';
    }
  });
}

function renderHowItWorksPage(root: HTMLElement): void {
  root.innerHTML = `
    ${pageHeader(
      'How CraveBowl Works',
      'From craving to your doorstep across Ibadan, Lagos, and Abuja.',
      '🚀 4 Simple Steps'
    )}
    <section class="section-dark">
      <div class="container">
        <div class="how-grid">
          <div class="how-step">
            <div class="how-icon">🔍</div>
            <div class="how-step-num">Step 01</div>
            <h3>Choose what you crave</h3>
            <p>Browse local restaurants, order supermarket groceries, grab Cook It recipe bundles, or book a chef.</p>
          </div>
          <div class="how-step">
            <div class="how-icon">🧺</div>
            <div class="how-step-num">Step 02</div>
            <h3>Build your bowl</h3>
            <p>Mix dishes and groceries in one basket organized by vendor, with transparent pricing in ₦.</p>
          </div>
          <div class="how-step">
            <div class="how-icon">💵</div>
            <div class="how-step-num">Step 03</div>
            <h3>Pay on delivery</h3>
            <p>Enter your address and phone number at checkout and pay safely with cash or transfer on arrival.</p>
          </div>
          <div class="how-step">
            <div class="how-icon">🛵</div>
            <div class="how-step-num">Step 04</div>
            <h3>Delivered hot & fresh</h3>
            <p>Our Express riders pick up and deliver straight to your doorstep in under 30 minutes for nearby kitchens.</p>
          </div>
        </div>
        <div style="text-align:center;margin-top:40px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
          <a href="/restaurants" class="btn-accent" style="text-decoration:none;">Explore restaurants</a>
          <a href="/cook-it" class="btn-ghost" style="color:var(--cb-cream);border-color:rgba(244,232,210,0.4);text-decoration:none;">Try Cook It</a>
        </div>
      </div>
    </section>
  `;
}

function renderAboutPage(root: HTMLElement): void {
  root.innerHTML = `
    ${pageHeader(
      'About CraveBowl',
      'Making good food easy to crave and enjoy — whether cooked for you, shopped for you, or cooked at home.',
      '🌿 Our Story'
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-two-col">
          <div class="cb-panel">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.4rem;margin-bottom:12px;">Built for real Nigerian kitchens & cravings</h2>
            <p style="color:#555;line-height:1.7;margin-bottom:14px;">
              CraveBowl brings neighbourhood kitchens, trusted supermarkets, measured recipe ingredient kits, and verified private chefs into one seamless experience across Ibadan, Lagos, and Abuja.
            </p>
            <p style="color:#555;line-height:1.7;">
              Whether it's smoky firewood jollof on a busy Tuesday, fresh tomatoes from TopMart, or a private suya chef for a family celebration, CraveBowl delivers everything in one bowl.
            </p>
          </div>
          <div class="cb-panel" id="careers">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.4rem;margin-bottom:12px;">Careers & Partnerships</h2>
            <p style="color:#555;line-height:1.7;margin-bottom:18px;">
              We're growing fast across Operations, Rider Fleet Support, Partner Success, and Culinary Verification.
            </p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <a href="/partner" class="btn-primary" style="text-decoration:none;">Partner with us</a>
              <a href="/contact?topic=careers" class="btn-ghost" style="text-decoration:none;">Get in touch</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderContactPage(root: HTMLElement, match: RouteMatch): void {
  const topic = match.query.get('topic') || 'general';
  root.innerHTML = `
    ${pageHeader(
      'Contact & Support',
      'Questions about an order, chef booking, or partnership? Send us a message.',
      '💬 We are here to help'
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-two-col">
          <div class="cb-panel">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.35rem;margin-bottom:14px;">Reach CraveBowl</h2>
            <div style="display:flex;flex-direction:column;gap:14px;color:#555;font-size:0.95rem;">
              <div><strong>Support Line:</strong> +234 800 CRAVE00 (Mon–Sun, 7am – 10pm)</div>
              <div><strong>Email:</strong> support@cravebowl.com</div>
              <div><strong>Cities:</strong> Ibadan · Lagos · Abuja</div>
              <div><strong>Quick help:</strong> <a href="/faq" style="color:var(--cb-orange);font-weight:700;">Read Frequently Asked Questions →</a></div>
            </div>
          </div>

          <div class="cb-panel">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.35rem;margin-bottom:14px;">Send a message</h2>
            <form id="contact-form" class="cb-form" novalidate>
              <div class="cb-field">
                <label for="ct-name">Your name</label>
                <input id="ct-name" name="name" type="text" placeholder="Full name" required />
              </div>
              <div class="cb-field">
                <label for="ct-email">Email address</label>
                <input id="ct-email" name="email" type="email" placeholder="you@example.com" required />
              </div>
              <div class="cb-field">
                <label for="ct-topic">Topic</label>
                <select id="ct-topic" name="topic">
                  <option value="general" ${topic === 'general' ? 'selected' : ''}>General support</option>
                  <option value="order" ${topic === 'order' ? 'selected' : ''}>Order help</option>
                  <option value="careers" ${topic === 'careers' ? 'selected' : ''}>Careers</option>
                  <option value="partner" ${topic === 'partner' ? 'selected' : ''}>Partnership inquiry</option>
                </select>
              </div>
              <div class="cb-field">
                <label for="ct-msg">Message</label>
                <textarea id="ct-msg" name="message" rows="4" placeholder="How can we help?" required></textarea>
              </div>
              <div class="cb-form-error" id="ct-error" role="alert"></div>
              <div class="cb-form-success" id="ct-success" role="status"></div>
              <button type="submit" class="btn-primary" id="ct-submit">Send message</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;

  const form = root.querySelector('#contact-form') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = form.querySelector('#ct-error') as HTMLElement;
    const okEl = form.querySelector('#ct-success') as HTMLElement;
    const btn = form.querySelector('#ct-submit') as HTMLButtonElement;
    errEl.textContent = '';
    okEl.textContent = '';

    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const message = String(fd.get('message') || '').trim();
    const selectedTopic = String(fd.get('topic') || 'general');

    if (name.length < 2) {
      errEl.textContent = 'Please enter your name.';
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      errEl.textContent = 'Please enter a valid email address.';
      return;
    }
    if (message.length < 6) {
      errEl.textContent = 'Please enter a message (at least 6 characters).';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic: selectedTopic, message }),
      });
      const data = await resp.json();
      okEl.innerHTML = `✅ Message received (Ticket <strong>${esc(data.ticketId || 'CB-MSG')}</strong>). Our team will reply to ${esc(email)} shortly.`;
      showToast('✅ Message sent to CraveBowl support!');
      form.reset();
    } catch {
      errEl.textContent = 'Could not send message right now. Please try again.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send message';
    }
  });
}

function renderPartnerPage(root: HTMLElement): void {
  root.innerHTML = `
    ${pageHeader(
      'Become a CraveBowl Partner',
      'Sell cooked meals, groceries, or private chef services to hungry customers in your city.',
      '🤝 Partner Onboarding'
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-panel" style="max-width:680px;margin:0 auto;">
          <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.5rem;margin-bottom:6px;">Tell us about your business</h2>
          <p style="color:#666;font-size:0.9rem;margin-bottom:20px;">Fast onboarding, fair commission, and dedicated rider dispatch.</p>
          <form id="partner-form" class="cb-form" novalidate>
            <div class="cb-form-row">
              <div class="cb-field">
                <label for="pt-type">Partner category</label>
                <select id="pt-type" name="partnerType">
                  <option value="restaurant">Restaurant / Kitchen</option>
                  <option value="supermarket">Supermarket / Market Vendor</option>
                  <option value="chef">Private / In-house Chef</option>
                </select>
              </div>
              <div class="cb-field">
                <label for="pt-city">City</label>
                <select id="pt-city" name="city">
                  ${CITIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="cb-field">
              <label for="pt-biz">Business or Chef name</label>
              <input id="pt-biz" name="businessName" type="text" placeholder="e.g. Mama T's Kitchen" required />
            </div>
            <div class="cb-form-row">
              <div class="cb-field">
                <label for="pt-owner">Contact person</label>
                <input id="pt-owner" name="contactName" type="text" placeholder="Full name" required />
              </div>
              <div class="cb-field">
                <label for="pt-phone">Phone number</label>
                <input id="pt-phone" name="phone" type="tel" placeholder="+234 800 000 0000" required />
              </div>
            </div>
            <div class="cb-field">
              <label for="pt-email">Email address</label>
              <input id="pt-email" name="email" type="email" placeholder="business@example.com" required />
            </div>
            <div class="cb-form-error" id="pt-error" role="alert"></div>
            <div class="cb-form-success" id="pt-success" role="status"></div>
            <button type="submit" class="btn-primary" id="pt-submit">Submit partner application</button>
          </form>
        </div>
      </div>
    </section>
  `;

  const form = root.querySelector('#partner-form') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = form.querySelector('#pt-error') as HTMLElement;
    const okEl = form.querySelector('#pt-success') as HTMLElement;
    const btn = form.querySelector('#pt-submit') as HTMLButtonElement;
    errEl.textContent = '';
    okEl.textContent = '';

    const fd = new FormData(form);
    const businessName = String(fd.get('businessName') || '').trim();
    const contactName = String(fd.get('contactName') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const email = String(fd.get('email') || '').trim();

    if (businessName.length < 2) {
      errEl.textContent = 'Please enter your business or chef name.';
      return;
    }
    if (contactName.length < 2) {
      errEl.textContent = 'Please enter a contact person name.';
      return;
    }
    if (phone.length < 7) {
      errEl.textContent = 'Please enter a valid phone number.';
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      errEl.textContent = 'Please enter a valid email address.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Submitting…';
    try {
      const resp = await fetch('/api/partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partnerType: fd.get('partnerType'),
          city: fd.get('city'),
          businessName,
          contactName,
          phone,
          email,
        }),
      });
      const data = await resp.json();
      okEl.innerHTML = `🎉 Application <strong>${esc(data.applicationId || 'CB-PTR')}</strong> received for <strong>${esc(businessName)}</strong>! Our onboarding team will contact ${esc(phone)} within 24 hours.`;
      showToast('🤝 Partner application submitted!');
      form.reset();
    } catch {
      errEl.textContent = 'Could not submit application right now. Please try again.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Submit partner application';
    }
  });
}

function renderCartPage(root: HTMLElement): void {
  const totals = getCartTotals();
  root.innerHTML = `
    ${pageHeader('Your CraveBowl Cart', 'Review your items grouped by vendor before checkout.', '🛒 Basket')}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        ${
          totals.count === 0
            ? `
          <div class="cb-panel" style="text-align:center;padding:56px 24px;max-width:560px;margin:0 auto;">
            <div style="display:flex;justify-content:center;margin-bottom:14px;">
              <img src="/assets/brand/crave-bowl-cart-mark.png" alt="CraveBowl" width="90" height="64" style="height:64px;width:auto;object-fit:contain;" />
            </div>
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:8px;">Your cart is empty</h2>
            <p style="color:#666;margin-bottom:24px;">Explore restaurants, groceries, or Cook It recipes to fill your bowl.</p>
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
              <a href="/restaurants" class="btn-primary" style="text-decoration:none;">Browse food</a>
              <a href="/cook-it" class="btn-ghost" style="text-decoration:none;">Explore Cook It</a>
            </div>
          </div>
        `
            : `
          <div class="cb-two-col">
            <div style="display:flex;flex-direction:column;gap:16px;">
              ${totals.groups
                .map(
                  (g) => `
                <div class="cb-panel">
                  <div class="cb-vendor-header" style="margin-bottom:14px;">
                    <span style="display:flex;align-items:center;gap:10px;min-width:0;">
                      ${renderVendorBadgeHTML(g.vendor, 'drawer')}
                      <span>${esc(g.vendor)}</span>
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
                        <button type="button" class="cb-step-btn" data-page-qty="${esc(it.id)}" data-delta="-1" aria-label="Decrease">−</button>
                        <span class="cb-step-val">${it.quantity}</span>
                        <button type="button" class="cb-step-btn" data-page-qty="${esc(it.id)}" data-delta="1" aria-label="Increase">+</button>
                      </div>
                      <button type="button" class="cb-remove-btn" data-page-remove="${esc(it.id)}" aria-label="Remove">🗑️</button>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              `
                )
                .join('')}
              <div>
                <button type="button" class="btn-ghost" id="clear-cart-page-btn">Clear cart</button>
              </div>
            </div>

            <div class="cb-panel" style="height:fit-content;">
              <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:16px;">Order Summary</h2>
              <div class="cb-summary-line"><span>Items (${totals.count})</span><span>${formatNaira(totals.subtotal)}</span></div>
              <div class="cb-summary-line"><span>Delivery fee</span><span>${formatNaira(totals.deliveryFee)}</span></div>
              <div class="cb-summary-line cb-summary-total"><span>Total</span><span>${formatNaira(totals.total)}</span></div>
              <p style="font-size:0.8rem;color:#666;margin-top:10px;">Payment: <strong>Pay on delivery</strong></p>
              <a href="/checkout" class="btn-accent" style="width:100%;justify-content:center;margin-top:16px;text-decoration:none;">Proceed to checkout</a>
            </div>
          </div>
        `
        }
      </div>
    </section>
  `;

  root.querySelectorAll('[data-page-qty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = btn as HTMLElement;
      updateCartQty(el.dataset.pageQty!, Number(el.dataset.delta || 0));
      renderCartPage(root);
    });
  });
  root.querySelectorAll('[data-page-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = btn as HTMLElement;
      removeCartItem(el.dataset.pageRemove!);
      renderCartPage(root);
    });
  });
  root.querySelector('#clear-cart-page-btn')?.addEventListener('click', () => {
    clearCart();
    renderCartPage(root);
    showToast('Cart cleared');
  });
}

function renderCheckoutPage(root: HTMLElement): void {
  const totals = getCartTotals();
  if (totals.count === 0) {
    root.innerHTML = `
      ${pageHeader('Checkout', 'Complete your delivery details.', '📦 Checkout')}
      <section class="section-cream" style="padding-top:40px;">
        <div class="container">
          <div class="cb-panel" style="text-align:center;padding:56px 24px;max-width:540px;margin:0 auto;">
            <div style="display:flex;justify-content:center;margin-bottom:14px;">
              <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="48" style="height:48px;width:auto;" />
            </div>
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:8px;">Your bowl is empty</h2>
            <p style="color:#666;margin-bottom:20px;">Add food or groceries before checking out.</p>
            <a href="/restaurants" class="btn-primary" style="text-decoration:none;">Browse restaurants</a>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const user = storeState.user;
  if (!user) {
    root.innerHTML = `
      ${pageHeader('Sign in to checkout', 'Your cart is saved! Sign in or create an account to place your order.', '🔒 Account Required')}
      <section class="section-cream" style="padding-top:40px;">
        <div class="container">
          <div style="display:flex;justify-content:center;margin-bottom:20px;">
            <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="48" style="height:48px;width:auto;" />
          </div>
          <div class="cb-two-col">
            <div class="cb-panel">
              <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.35rem;margin-bottom:10px;">Continue to checkout</h2>
              <p style="color:#666;font-size:0.9rem;line-height:1.6;margin-bottom:20px;">
                Guests can browse and fill a cart anytime. Sign in now so we can link your order to your account and delivery updates.
              </p>
              <div style="display:flex;flex-direction:column;gap:12px;">
                <button type="button" class="btn-primary" id="checkout-google-btn" style="justify-content:center;">Continue with Google</button>
                <a href="/login?redirect=%2Fcheckout" class="btn-accent" style="justify-content:center;text-decoration:none;">Sign in with Email</a>
                <a href="/signup?redirect=%2Fcheckout" class="btn-ghost" style="justify-content:center;text-decoration:none;">Create an account</a>
              </div>
              <div class="cb-form-error" id="chk-auth-err" style="margin-top:12px;" role="alert"></div>
            </div>
            <div class="cb-panel" style="height:fit-content;">
              <h3 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:14px;">Saved Cart (${totals.count} items)</h3>
              <div class="cb-summary-line"><span>Subtotal</span><span>${formatNaira(totals.subtotal)}</span></div>
              <div class="cb-summary-line"><span>Delivery fee</span><span>${formatNaira(totals.deliveryFee)}</span></div>
              <div class="cb-summary-line cb-summary-total"><span>Total</span><span>${formatNaira(totals.total)}</span></div>
            </div>
          </div>
        </div>
      </section>
    `;
    root.querySelector('#checkout-google-btn')?.addEventListener('click', async () => {
      const errEl = root.querySelector('#chk-auth-err') as HTMLElement;
      errEl.textContent = '';
      try {
        await signInWithGoogle();
        showToast('✅ Signed in! Complete your delivery details.');
      } catch (err) {
        errEl.textContent = mapAuthError(err);
      }
    });
    return;
  }

  const defaultAddr = storeState.addresses[0];
  const defaultPhone = defaultAddr?.phone || storeState.profile?.phone || '';

  root.innerHTML = `
    ${pageHeader('Checkout', `Delivering in ${storeState.city}. Review your address and confirm your order.`, '📦 Final Step')}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div style="display:flex;justify-content:center;margin-bottom:20px;">
          <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="48" style="height:48px;width:auto;" />
        </div>
        <div class="cb-two-col">
          <div class="cb-panel">
            ${
              storeState.addresses.length > 0
                ? `
              <div style="margin-bottom:20px;">
                <label style="font-weight:700;font-size:0.85rem;color:var(--cb-green);display:block;margin-bottom:8px;">Use a saved address</label>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${storeState.addresses
                    .map(
                      (a) => `
                    <button type="button" class="cat-chip" data-fill-addr="${esc(a.id)}">📍 ${esc(a.label)}: ${esc(a.street)}</button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }

            <form id="checkout-form" class="cb-form" novalidate>
              <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:4px;">Delivery Details</h2>
              <div class="cb-field">
                <label for="chk-address">Delivery street address</label>
                <input id="chk-address" name="address" type="text" value="${esc(defaultAddr ? `${defaultAddr.street}, ${defaultAddr.city}` : '')}" placeholder="House number, street, landmark, city" required />
              </div>
              <div class="cb-field">
                <label for="chk-phone">Phone number</label>
                <input id="chk-phone" name="phone" type="tel" value="${esc(defaultPhone)}" placeholder="+234 800 000 0000" required />
              </div>
              <div class="cb-field">
                <label for="chk-notes">Delivery notes (optional)</label>
                <textarea id="chk-notes" name="notes" rows="3" placeholder="Gate code, call on arrival, extra pepper…">${esc(defaultAddr?.notes || '')}</textarea>
              </div>

              <div class="cb-payment-box">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                  <div>
                    <div style="font-weight:800;color:var(--cb-green);">💵 Pay on delivery</div>
                    <div style="font-size:0.82rem;color:#555;margin-top:2px;">Pay your rider with cash or instant bank transfer when your order arrives.</div>
                  </div>
                  <span class="rest-pill">Selected</span>
                </div>
              </div>

              <div class="cb-form-error" id="chk-error" role="alert"></div>
              <button type="submit" class="btn-accent" id="chk-submit" style="justify-content:center;width:100%;">
                Place order · Pay on delivery (${formatNaira(totals.total)})
              </button>
            </form>
          </div>

          <div class="cb-panel" style="height:fit-content;">
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:14px;">Order Summary</h2>
            ${totals.groups
              .map(
                (g) => `
              <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #eee;">
                <div style="font-weight:700;font-size:0.85rem;color:var(--cb-green);margin-bottom:8px;display:flex;align-items:center;gap:8px;">
                  ${renderVendorBadgeHTML(g.vendor, 'drawer')}
                  <span>${esc(g.vendor)}</span>
                </div>
                ${g.items
                  .map(
                    (it) => `
                  <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px;gap:8px;">
                    <span>${it.quantity}× ${esc(it.name)}</span>
                    <span style="font-weight:600;">${formatNaira(it.unitPrice * it.quantity)}</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
              )
              .join('')}
            <div class="cb-summary-line"><span>Subtotal</span><span>${formatNaira(totals.subtotal)}</span></div>
            <div class="cb-summary-line"><span>Delivery fee</span><span>${formatNaira(totals.deliveryFee)}</span></div>
            <div class="cb-summary-line cb-summary-total"><span>Total</span><span>${formatNaira(totals.total)}</span></div>
          </div>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-fill-addr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.fillAddr!;
      const addr = storeState.addresses.find((a) => a.id === id);
      if (!addr) return;
      (root.querySelector('#chk-address') as HTMLInputElement).value = `${addr.street}, ${addr.city}`;
      (root.querySelector('#chk-phone') as HTMLInputElement).value = addr.phone;
      (root.querySelector('#chk-notes') as HTMLTextAreaElement).value = addr.notes || '';
    });
  });

  const form = root.querySelector('#checkout-form') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = form.querySelector('#chk-error') as HTMLElement;
    const btn = form.querySelector('#chk-submit') as HTMLButtonElement;
    errEl.textContent = '';

    const fd = new FormData(form);
    const address = String(fd.get('address') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const notes = String(fd.get('notes') || '').trim();

    if (address.length < 4) {
      errEl.textContent = 'Please enter a complete delivery address.';
      return;
    }
    if (phone.length < 7) {
      errEl.textContent = 'Please enter a valid contact phone number.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Placing order…';
    try {
      const order = await placeOrder({ address, phone, notes });
      showToast(`🎉 Order ${order.orderNumber} confirmed!`);
      navigate(`/order/${encodeURIComponent(order.id)}`);
    } catch (err) {
      errEl.textContent = err instanceof Error ? err.message : 'Could not place order. Please try again.';
      btn.disabled = false;
      btn.textContent = `Place order · Pay on delivery (${formatNaira(totals.total)})`;
    }
  });
}

async function renderOrderConfirmationPage(root: HTMLElement, id: string): Promise<void> {
  root.innerHTML = `
    ${pageHeader('Order Details', 'Loading your CraveBowl order…', '📦 Order Tracking')}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-panel" style="display:flex;align-items:center;gap:14px;justify-content:center;padding:40px 24px;">
          <img src="/assets/brand/crave-bowl-icon.png" alt="CraveBowl" width="40" height="40" class="cb-spinner-icon" />
          <span style="font-weight:700;color:var(--cb-green);">Loading order details…</span>
        </div>
      </div>
    </section>
  `;
  const order = await getOrderById(id);
  if (!order) {
    root.innerHTML = `
      ${pageHeader('Order Not Found', 'We could not locate that order in your account.', '📦 Orders')}
      <section class="section-cream" style="padding-top:40px;">
        <div class="container">
          <div class="cb-panel" style="text-align:center;padding:48px 24px;">
            <div style="display:flex;justify-content:center;margin-bottom:16px;">
              <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="48" style="height:48px;width:auto;" />
            </div>
            <p style="color:#666;margin-bottom:18px;">Make sure you are signed in to the account that placed this order.</p>
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
              <a href="/account?tab=orders" class="btn-primary" style="text-decoration:none;">View order history</a>
              <a href="/" class="btn-ghost" style="text-decoration:none;">Back home</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  setPageTitle(`Order ${order.orderNumber}`);
  root.innerHTML = `
    ${pageHeader(
      `Order ${order.orderNumber}`,
      order.status === 'cancelled'
        ? 'This order has been cancelled.'
        : 'Thank you! Your order is confirmed and being prepared.',
      order.status === 'cancelled' ? '❌ Cancelled' : '✅ Order Confirmed'
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-panel" style="max-width:760px;margin:0 auto;">
          <div style="display:flex;justify-content:center;margin-bottom:16px;">
            <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="48" style="height:48px;width:auto;" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid #eee;">
            <div>
              <div style="font-size:0.8rem;color:#777;">Order number</div>
              <div style="font-family:'Inter',sans-serif;font-weight:800;font-size:1.35rem;color:var(--cb-green);">${esc(order.orderNumber)}</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <span class="rest-pill">${esc(order.status.toUpperCase())}</span>
              <span class="rest-pill gold">💵 Pay on delivery</span>
            </div>
          </div>

          <div style="display:grid;gap:12px;margin-bottom:20px;font-size:0.9rem;color:#444;">
            <div><strong>Delivery address:</strong> ${esc(order.address)}</div>
            <div><strong>Phone:</strong> ${esc(order.phone)}</div>
            ${order.notes ? `<div><strong>Delivery notes:</strong> ${esc(order.notes)}</div>` : ''}
          </div>

          <h3 style="font-weight:800;color:var(--cb-green);margin-bottom:10px;">Items</h3>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;">
            ${
              order.items && order.items.length
                ? order.items
                    .map(
                      (it) => `
                  <div style="display:flex;justify-content:space-between;font-size:0.9rem;padding:8px 0;border-bottom:1px solid #f3ece0;">
                    <span>${esc(it.emoji)} ${it.quantity}× ${esc(it.name)} <span style="color:#888;font-size:0.8rem;">(${esc(it.vendor)})</span></span>
                    <span style="font-weight:700;">${formatNaira(it.unitPrice * it.quantity)}</span>
                  </div>
                `
                    )
                    .join('')
                : `<p style="font-size:0.9rem;color:#555;">${esc(order.itemsSummary)}</p>`
            }
          </div>

          <div class="cb-summary-line"><span>Subtotal</span><span>${formatNaira(order.subtotal)}</span></div>
          <div class="cb-summary-line"><span>Delivery fee</span><span>${formatNaira(order.deliveryFee)}</span></div>
          <div class="cb-summary-line cb-summary-total"><span>Total (Pay on delivery)</span><span>${formatNaira(order.total)}</span></div>

          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px;">
            <a href="/account?tab=orders" class="btn-primary" style="text-decoration:none;">Order history</a>
            <a href="/" class="btn-ghost" style="text-decoration:none;">Order more food</a>
            ${
              order.status === 'confirmed'
                ? `<button type="button" class="btn-ghost" id="cancel-order-btn" style="border-color:var(--cb-orange);color:var(--cb-orange-dark);">Cancel order</button>`
                : ''
            }
          </div>
        </div>
      </div>
    </section>
  `;

  root.querySelector('#cancel-order-btn')?.addEventListener('click', async () => {
    await cancelOrder(order.id);
    showToast('Order cancelled');
    await renderOrderConfirmationPage(root, order.id);
  });
}

function renderSearchPage(root: HTMLElement, match: RouteMatch): void {
  const initialQ = (match.query.get('q') || '').trim();
  root.innerHTML = `
    <section class="cb-page-hero">
      <div class="container">
        <h1 class="cb-page-title">Search CraveBowl</h1>
        <p class="cb-page-sub" style="margin-bottom:20px;">Search foods, restaurants, groceries, recipes, and chefs.</p>
        <form id="page-search-form" class="search-bar" style="margin-bottom:0;">
          <span style="font-size:1.1rem;">🔍</span>
          <input id="page-search-input" type="text" value="${esc(initialQ)}" placeholder="Search for jollof rice, suya, groceries, chefs…" />
          <button type="submit" class="btn-primary" style="padding:10px 20px;font-size:0.875rem;">Search</button>
        </form>
      </div>
    </section>
    <section class="section-cream" style="padding-top:40px;">
      <div class="container" id="search-results-container"></div>
    </section>
  `;

  const renderResults = (qRaw: string) => {
    const q = qRaw.trim().toLowerCase();
    const container = root.querySelector('#search-results-container') as HTMLElement;
    const allGroceries = supermarkets.flatMap((s) => s.items);

    const matchedFoods = q
      ? foods.filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.vendor.toLowerCase().includes(q) ||
            f.cat.toLowerCase().includes(q)
        )
      : foods;
    const matchedRests = q
      ? restaurants.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.tags.some((t) => t.toLowerCase().includes(q)) ||
            r.location.toLowerCase().includes(q)
        )
      : restaurants;
    const matchedGroceries = q
      ? allGroceries.filter(
          (g) =>
            g.name.toLowerCase().includes(q) ||
            g.vendor.toLowerCase().includes(q) ||
            g.cat.toLowerCase().includes(q)
        )
      : allGroceries.slice(0, 4);
    const matchedRecipes = q
      ? recipes.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.ingredients.some((i) => i.name.toLowerCase().includes(q))
        )
      : [];
    const matchedChefs = q
      ? chefs.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.spec.toLowerCase().includes(q) ||
            c.location.toLowerCase().includes(q)
        )
      : chefs;

    const total =
      matchedFoods.length +
      matchedRests.length +
      matchedGroceries.length +
      matchedRecipes.length +
      matchedChefs.length;

    if (q && total === 0) {
      container.innerHTML = `
        <div class="cb-panel" style="text-align:center;padding:48px 24px;">
          <div style="font-size:3rem;margin-bottom:10px;">🔍</div>
          <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:8px;">No matches for "${esc(qRaw)}"</h2>
          <p style="color:#666;margin-bottom:20px;">Try searching for "jollof", "suya", "tomatoes", "egusi", or "chef".</p>
          <button type="button" class="btn-primary" id="search-reset-btn">Show all items</button>
        </div>
      `;
      container.querySelector('#search-reset-btn')?.addEventListener('click', () => {
        (root.querySelector('#page-search-input') as HTMLInputElement).value = '';
        renderResults('');
      });
      return;
    }

    container.innerHTML = `
      ${
        q
          ? `<p style="color:#555;font-weight:600;margin-bottom:24px;">Showing ${total} results for "${esc(qRaw)}"</p>`
          : `<p style="color:#555;font-weight:600;margin-bottom:24px;">Popular across CraveBowl</p>`
      }
      ${
        matchedFoods.length
          ? `<h2 class="cb-subhead">🍽️ Dishes (${matchedFoods.length})</h2><div class="cards-row" style="margin-bottom:36px;">${matchedFoods.map((f) => renderFoodCardHTML(f, 'food')).join('')}</div>`
          : ''
      }
      ${
        matchedRests.length
          ? `<h2 class="cb-subhead">🏪 Restaurants (${matchedRests.length})</h2><div class="restaurant-row" style="margin-bottom:36px;">${matchedRests.map(renderRestaurantCardHTML).join('')}</div>`
          : ''
      }
      ${
        matchedGroceries.length
          ? `<h2 class="cb-subhead">🛒 Groceries (${matchedGroceries.length})</h2><div class="cards-row" style="margin-bottom:36px;">${matchedGroceries.map((g) => renderFoodCardHTML(g, 'grocery')).join('')}</div>`
          : ''
      }
      ${
        matchedRecipes.length
          ? `<h2 class="cb-subhead">🥘 Cook It Recipes (${matchedRecipes.length})</h2><div class="cards-row" style="margin-bottom:36px;">${matchedRecipes.map(renderRecipeCardHTML).join('')}</div>`
          : ''
      }
      ${
        matchedChefs.length
          ? `<h2 class="cb-subhead">👨‍🍳 Chefs (${matchedChefs.length})</h2><div class="cards-row">${matchedChefs.map(renderChefCardHTML).join('')}</div>`
          : ''
      }
    `;
  };

  renderResults(initialQ);

  const form = root.querySelector('#page-search-form') as HTMLFormElement;
  const input = root.querySelector('#page-search-input') as HTMLInputElement;
  input.addEventListener('input', () => renderResults(input.value));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    window.history.replaceState({}, '', val ? `/search?q=${encodeURIComponent(val)}` : '/search');
    renderResults(val);
  });
}

function renderLoginPage(root: HTMLElement, match: RouteMatch): void {
  const redirect = match.query.get('redirect') || '/account';
  if (storeState.user) {
    navigate(redirect, true);
    return;
  }
  root.innerHTML = `
    ${pageHeader('Sign in to CraveBowl', 'Access your saved addresses, favourites, and order history.', '👋 Welcome back')}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-panel" style="max-width:460px;margin:0 auto;">
          <div style="display:flex;justify-content:center;margin-bottom:18px;">
            <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="48" style="height:48px;width:auto;" />
          </div>
          <button type="button" class="cb-google-btn" id="login-google-btn">
            <span>G</span> Continue with Google
          </button>

          <div class="cb-divider"><span>or sign in with email</span></div>

          <form id="login-form" class="cb-form" novalidate>
            <div class="cb-field">
              <label for="login-email">Email address</label>
              <input id="login-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
            </div>
            <div class="cb-field">
              <label for="login-pw">Password</label>
              <div class="cb-pw-wrap">
                <input id="login-pw" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required />
                <button type="button" class="cb-pw-toggle" data-toggle-pw="login-pw" aria-label="Show password">Show</button>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="button" class="cb-text-link" id="forgot-pw-btn">Forgot password?</button>
            </div>
            <div class="cb-form-error" id="login-error" role="alert"></div>
            <div class="cb-form-success" id="login-success" role="status"></div>
            <button type="submit" class="btn-primary" id="login-submit" style="width:100%;justify-content:center;">Sign in</button>
          </form>

          <p style="text-align:center;font-size:0.875rem;color:#666;margin-top:18px;">
            New to CraveBowl? <a href="/signup?redirect=${encodeURIComponent(redirect)}" style="color:var(--cb-orange);font-weight:700;">Create an account</a>
          </p>
        </div>
      </div>
    </section>
  `;

  wirePasswordToggles(root);

  root.querySelector('#login-google-btn')?.addEventListener('click', async () => {
    const errEl = root.querySelector('#login-error') as HTMLElement;
    errEl.textContent = '';
    try {
      await signInWithGoogle();
      showToast('👋 Welcome to CraveBowl!');
      navigate(redirect);
    } catch (err) {
      errEl.textContent = mapAuthError(err);
    }
  });

  root.querySelector('#forgot-pw-btn')?.addEventListener('click', async () => {
    const errEl = root.querySelector('#login-error') as HTMLElement;
    const okEl = root.querySelector('#login-success') as HTMLElement;
    errEl.textContent = '';
    okEl.textContent = '';
    const email = (root.querySelector('#login-email') as HTMLInputElement).value.trim();
    if (!email || !email.includes('@')) {
      errEl.textContent = 'Enter your email address above, then click Forgot password.';
      return;
    }
    try {
      await resetPassword(email);
      okEl.textContent = `Password reset email sent to ${email}. Check your inbox.`;
    } catch (err) {
      errEl.textContent = mapAuthError(err);
    }
  });

  const form = root.querySelector('#login-form') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = form.querySelector('#login-error') as HTMLElement;
    const okEl = form.querySelector('#login-success') as HTMLElement;
    const btn = form.querySelector('#login-submit') as HTMLButtonElement;
    errEl.textContent = '';
    okEl.textContent = '';

    const email = (form.querySelector('#login-email') as HTMLInputElement).value.trim();
    const pw = (form.querySelector('#login-pw') as HTMLInputElement).value;
    if (!email || !email.includes('@')) {
      errEl.textContent = 'Please enter a valid email address.';
      return;
    }
    if (pw.length < 6) {
      errEl.textContent = 'Password must be at least 6 characters.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Signing in…';
    try {
      await signInWithEmail(email, pw);
      showToast('👋 Signed in!');
      navigate(redirect);
    } catch (err) {
      errEl.textContent = mapAuthError(err);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign in';
    }
  });
}

function renderSignupPage(root: HTMLElement, match: RouteMatch): void {
  const redirect = match.query.get('redirect') || '/account';
  if (storeState.user) {
    navigate(redirect, true);
    return;
  }
  root.innerHTML = `
    ${pageHeader('Create your CraveBowl account', 'Save addresses, favourite dishes, and track every order.', '🍲 Join CraveBowl')}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container">
        <div class="cb-panel" style="max-width:460px;margin:0 auto;">
          <div style="display:flex;justify-content:center;margin-bottom:18px;">
            <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="48" style="height:48px;width:auto;" />
          </div>
          <button type="button" class="cb-google-btn" id="signup-google-btn">
            <span>G</span> Continue with Google
          </button>

          <div class="cb-divider"><span>or sign up with email</span></div>

          <form id="signup-form" class="cb-form" novalidate>
            <div class="cb-field">
              <label for="su-name">Full name</label>
              <input id="su-name" name="name" type="text" autocomplete="name" placeholder="e.g. Funmilayo Adeyemi" required />
            </div>
            <div class="cb-field">
              <label for="su-email">Email address</label>
              <input id="su-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
            </div>
            <div class="cb-field">
              <label for="su-pw">Password (min 6 characters)</label>
              <div class="cb-pw-wrap">
                <input id="su-pw" name="password" type="password" autocomplete="new-password" placeholder="Create a password" required />
                <button type="button" class="cb-pw-toggle" data-toggle-pw="su-pw" aria-label="Show password">Show</button>
              </div>
            </div>
            <div class="cb-form-error" id="su-error" role="alert"></div>
            <button type="submit" class="btn-primary" id="su-submit" style="width:100%;justify-content:center;">Create account</button>
          </form>

          <p style="text-align:center;font-size:0.875rem;color:#666;margin-top:18px;">
            Already have an account? <a href="/login?redirect=${encodeURIComponent(redirect)}" style="color:var(--cb-orange);font-weight:700;">Sign in</a>
          </p>
        </div>
      </div>
    </section>
  `;

  wirePasswordToggles(root);

  root.querySelector('#signup-google-btn')?.addEventListener('click', async () => {
    const errEl = root.querySelector('#su-error') as HTMLElement;
    errEl.textContent = '';
    try {
      await signInWithGoogle();
      showToast('🎉 Welcome to CraveBowl!');
      navigate(redirect);
    } catch (err) {
      errEl.textContent = mapAuthError(err);
    }
  });

  const form = root.querySelector('#signup-form') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = form.querySelector('#su-error') as HTMLElement;
    const btn = form.querySelector('#su-submit') as HTMLButtonElement;
    errEl.textContent = '';

    const name = (form.querySelector('#su-name') as HTMLInputElement).value.trim();
    const email = (form.querySelector('#su-email') as HTMLInputElement).value.trim();
    const pw = (form.querySelector('#su-pw') as HTMLInputElement).value;

    if (name.length < 2) {
      errEl.textContent = 'Please enter your full name.';
      return;
    }
    if (!email || !email.includes('@')) {
      errEl.textContent = 'Please enter a valid email address.';
      return;
    }
    if (pw.length < 6) {
      errEl.textContent = 'Password must be at least 6 characters.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Creating account…';
    try {
      await signUpWithEmail(name, email, pw);
      showToast('🎉 Account created! Check your email to verify.');
      navigate(redirect);
    } catch (err) {
      errEl.textContent = mapAuthError(err);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Create account';
    }
  });
}

function wirePasswordToggles(root: HTMLElement): void {
  root.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = (btn as HTMLElement).dataset.togglePw!;
      const input = root.querySelector(`#${targetId}`) as HTMLInputElement | null;
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });
}

function renderAccountPage(root: HTMLElement, match: RouteMatch): void {
  const user = storeState.user;
  if (!user) {
    root.innerHTML = `
      ${pageHeader('Your CraveBowl Account', 'Sign in to view your profile, saved addresses, order history, and favourites.', '👤 Account')}
      <section class="section-cream" style="padding-top:40px;">
        <div class="container">
          <div class="cb-panel" style="text-align:center;padding:48px 24px;max-width:520px;margin:0 auto;">
            <div style="font-size:3.5rem;margin-bottom:12px;">👤</div>
            <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:8px;">Sign in to continue</h2>
            <p style="color:#666;margin-bottom:24px;">View past orders, saved delivery addresses, and your favourite meals.</p>
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
              <a href="/login?redirect=%2Faccount" class="btn-primary" style="text-decoration:none;">Sign in</a>
              <a href="/signup?redirect=%2Faccount" class="btn-ghost" style="text-decoration:none;">Create account</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const activeTab = match.query.get('tab') || 'profile';
  const displayName = storeState.profile?.displayName || user.displayName || 'Customer';
  const phone = storeState.profile?.phone || '';

  root.innerHTML = `
    ${pageHeader(`Hello, ${displayName}`, user.email || '', '👤 My Account')}
    <section class="section-cream" style="padding-top:32px;">
      <div class="container">
        ${
          !user.emailVerified
            ? `
          <div class="cb-panel" style="background:rgba(248,184,78,0.22);border:2px solid var(--cb-gold);margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <strong style="color:var(--cb-green);">Verify your email to sync across devices</strong>
              <p style="font-size:0.85rem;color:#555;margin-top:2px;">We sent a verification link to ${esc(user.email || '')}. Your data is saved in this browser until verified.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-primary" style="padding:8px 16px;font-size:0.82rem;" id="resend-verify-btn">Resend email</button>
              <button type="button" class="btn-ghost" style="padding:8px 16px;font-size:0.82rem;" id="refresh-verify-btn">I verified</button>
            </div>
          </div>
        `
            : ''
        }

        <div class="cat-chips" style="margin-bottom:24px;">
          <a href="/account?tab=profile" class="cat-chip ${activeTab === 'profile' ? 'active' : ''}" style="text-decoration:none;">👤 Profile</a>
          <a href="/account?tab=addresses" class="cat-chip ${activeTab === 'addresses' ? 'active' : ''}" style="text-decoration:none;">📍 Addresses (${storeState.addresses.length})</a>
          <a href="/account?tab=orders" class="cat-chip ${activeTab === 'orders' ? 'active' : ''}" style="text-decoration:none;">📦 Orders (${storeState.orders.length})</a>
          <a href="/account?tab=favourites" class="cat-chip ${activeTab === 'favourites' ? 'active' : ''}" style="text-decoration:none;">❤️ Favourites (${storeState.favourites.length})</a>
          <a href="/account?tab=bookings" class="cat-chip ${activeTab === 'bookings' ? 'active' : ''}" style="text-decoration:none;">👨‍🍳 Chef Bookings (${storeState.bookings.length})</a>
        </div>

        <div id="account-tab-body"></div>
      </div>
    </section>
  `;

  root.querySelector('#resend-verify-btn')?.addEventListener('click', async () => {
    try {
      await resendVerificationEmail(user);
      showToast('📧 Verification email sent!');
    } catch {
      showToast('Please check your inbox or wait a moment.');
    }
  });
  root.querySelector('#refresh-verify-btn')?.addEventListener('click', async () => {
    await user.reload();
    if (user.emailVerified) {
      showToast('✅ Email verified!');
      renderAccountPage(root, match);
    } else {
      showToast('Email not verified yet — check your inbox.');
    }
  });

  const body = root.querySelector('#account-tab-body') as HTMLElement;

  if (activeTab === 'profile') {
    body.innerHTML = `
      <div class="cb-panel" style="max-width:560px;">
        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:16px;">Profile details</h2>
        <form id="profile-form" class="cb-form" novalidate>
          <div class="cb-field">
            <label for="pf-name">Display name</label>
            <input id="pf-name" name="displayName" type="text" value="${esc(displayName)}" required />
          </div>
          <div class="cb-field">
            <label for="pf-email">Email</label>
            <input id="pf-email" type="email" value="${esc(user.email || '')}" disabled />
          </div>
          <div class="cb-field">
            <label for="pf-phone">Phone number</label>
            <input id="pf-phone" name="phone" type="tel" value="${esc(phone)}" placeholder="+234 800 000 0000" />
          </div>
          <div class="cb-form-error" id="pf-error" role="alert"></div>
          <div class="cb-form-success" id="pf-success" role="status"></div>
          <button type="submit" class="btn-primary" id="pf-submit">Save profile</button>
        </form>
      </div>
    `;
    const form = body.querySelector('#profile-form') as HTMLFormElement;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = form.querySelector('#pf-error') as HTMLElement;
      const okEl = form.querySelector('#pf-success') as HTMLElement;
      const btn = form.querySelector('#pf-submit') as HTMLButtonElement;
      errEl.textContent = '';
      okEl.textContent = '';

      const newName = (form.querySelector('#pf-name') as HTMLInputElement).value.trim();
      const newPhone = (form.querySelector('#pf-phone') as HTMLInputElement).value.trim();
      if (newName.length < 2) {
        errEl.textContent = 'Name must be at least 2 characters.';
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Saving…';
      try {
        await updateProfileInfo(newName, newPhone);
        okEl.textContent = '✅ Profile updated.';
        showToast('✅ Profile saved!');
      } catch {
        errEl.textContent = 'Could not update profile. Please try again.';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save profile';
      }
    });
  } else if (activeTab === 'addresses') {
    body.innerHTML = `
      <div class="cb-two-col">
        <div class="cb-panel">
          <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:16px;">Saved addresses</h2>
          ${
            storeState.addresses.length === 0
              ? `<p style="color:#666;font-size:0.9rem;">No saved addresses yet. Add one on the right for faster checkout.</p>`
              : `<div style="display:flex;flex-direction:column;gap:12px;">
                ${storeState.addresses
                  .map(
                    (a) => `
                  <div style="border:1.5px solid #e6dcc8;border-radius:16px;padding:14px;display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
                    <div>
                      <div style="font-weight:800;color:var(--cb-green);">${esc(a.label)}</div>
                      <div style="font-size:0.875rem;color:#444;margin-top:2px;">${esc(a.street)}, ${esc(a.city)}</div>
                      <div style="font-size:0.8rem;color:#777;margin-top:2px;">📞 ${esc(a.phone)}</div>
                    </div>
                    <button type="button" class="cb-remove-btn" data-del-addr="${esc(a.id)}" aria-label="Delete address">🗑️</button>
                  </div>
                `
                  )
                  .join('')}
              </div>`
          }
        </div>
        <div class="cb-panel">
          <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);font-size:1.3rem;margin-bottom:16px;">Add new address</h2>
          <form id="addr-form" class="cb-form" novalidate>
            <div class="cb-field">
              <label for="ad-label">Label (e.g. Home, Office)</label>
              <input id="ad-label" name="label" type="text" placeholder="Home" required />
            </div>
            <div class="cb-field">
              <label for="ad-street">Street address</label>
              <input id="ad-street" name="street" type="text" placeholder="12 Awolowo Ave, Bodija" required />
            </div>
            <div class="cb-form-row">
              <div class="cb-field">
                <label for="ad-city">City</label>
                <select id="ad-city" name="city">
                  ${CITIES.map((c) => `<option value="${esc(c)}" ${c === storeState.city ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                </select>
              </div>
              <div class="cb-field">
                <label for="ad-phone">Phone</label>
                <input id="ad-phone" name="phone" type="tel" placeholder="+234 800 000 0000" required />
              </div>
            </div>
            <div class="cb-form-error" id="ad-error" role="alert"></div>
            <button type="submit" class="btn-primary" id="ad-submit">Save address</button>
          </form>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-del-addr]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await removeSavedAddress((btn as HTMLElement).dataset.delAddr!);
        showToast('Address removed');
        renderAccountPage(root, match);
      });
    });

    const form = body.querySelector('#addr-form') as HTMLFormElement;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = form.querySelector('#ad-error') as HTMLElement;
      errEl.textContent = '';
      const fd = new FormData(form);
      const label = String(fd.get('label') || '').trim();
      const street = String(fd.get('street') || '').trim();
      const city = String(fd.get('city') || '').trim();
      const addrPhone = String(fd.get('phone') || '').trim();
      if (!label) {
        errEl.textContent = 'Please enter a label (e.g. Home).';
        return;
      }
      if (street.length < 4) {
        errEl.textContent = 'Please enter a valid street address.';
        return;
      }
      if (addrPhone.length < 7) {
        errEl.textContent = 'Please enter a valid phone number.';
        return;
      }
      await addSavedAddress({ label, street, city, phone: addrPhone, notes: '' });
      showToast('📍 Address saved!');
      renderAccountPage(root, match);
    });
  } else if (activeTab === 'orders') {
    body.innerHTML =
      storeState.orders.length === 0
        ? `
      <div class="cb-panel" style="text-align:center;padding:48px 24px;">
        <div style="font-size:3rem;margin-bottom:10px;">📦</div>
        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:8px;">No orders yet</h2>
        <p style="color:#666;margin-bottom:20px;">Once you place an order, it will appear right here.</p>
        <a href="/restaurants" class="btn-primary" style="text-decoration:none;">Order food now</a>
      </div>
    `
        : `
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${storeState.orders
          .map(
            (o) => `
          <div class="cb-panel" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <strong style="color:var(--cb-green);font-size:1.05rem;">${esc(o.orderNumber)}</strong>
                <span class="rest-pill">${esc(o.status)}</span>
                <span class="rest-pill gold">Pay on delivery</span>
              </div>
              <div style="font-size:0.875rem;color:#555;margin-top:6px;">${esc(o.itemsSummary)}</div>
              <div style="font-size:0.8rem;color:#888;margin-top:4px;">📍 ${esc(o.address)} · ${new Date(o.createdAtMs).toLocaleDateString()}</div>
            </div>
            <div style="display:flex;align-items:center;gap:14px;">
              <strong style="font-size:1.1rem;color:var(--cb-green);">${formatNaira(o.total)}</strong>
              <a href="/order/${esc(o.id)}" class="btn-ghost" style="padding:8px 18px;font-size:0.85rem;text-decoration:none;">View order</a>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  } else if (activeTab === 'favourites') {
    body.innerHTML =
      storeState.favourites.length === 0
        ? `
      <div class="cb-panel" style="text-align:center;padding:48px 24px;">
        <div style="font-size:3rem;margin-bottom:10px;">🤍</div>
        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:8px;">No favourites saved yet</h2>
        <p style="color:#666;margin-bottom:20px;">Tap the heart icon on any meal, grocery, recipe, restaurant, or chef to save it here.</p>
        <a href="/restaurants" class="btn-primary" style="text-decoration:none;">Explore menu</a>
      </div>
    `
        : `
      <div class="cards-row">
        ${storeState.favourites
          .map(
            (f) => `
          <div class="food-card">
            <div class="food-card-img-wrap">
              ${renderMediaBoxHTML({
                image: f.image || findItemImageById(f.itemId),
                alt: f.name,
                name: f.name,
                variant: f.itemType === 'chef' ? 'chef' : 'square',
                width: 400,
                height: f.itemType === 'chef' ? 500 : 400,
              })}
            </div>
            <button
              type="button"
              class="heart-btn is-faved"
              aria-label="Remove ${esc(f.name)} from favourites"
              data-acct-unfav="${esc(f.itemId)}"
            >❤️</button>
            <div class="food-card-body">
              <div class="food-card-name">${esc(f.name)}</div>
              <div class="food-card-vendor">${esc(f.vendor)}</div>
              <div class="food-card-footer">
                <span class="rest-pill">${esc(f.itemType)}</span>
                ${f.price > 0 ? `<div class="food-card-price">${formatNaira(f.price)}</div>` : ''}
              </div>
            </div>
            ${
              f.price > 0 && (f.itemType === 'food' || f.itemType === 'grocery')
                ? `<button type="button" class="add-btn" data-add-id="${esc(f.itemId)}" data-add-name="${esc(f.name)}" data-add-vendor="${esc(f.vendor)}" data-add-price="${f.price}" data-add-emoji="${esc(f.emoji)}" data-add-image="${esc(f.image || findItemImageById(f.itemId))}">+</button>`
                : ''
            }
          </div>
        `
          )
          .join('')}
      </div>
    `;
    body.querySelectorAll('[data-acct-unfav]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = (btn as HTMLElement).dataset.acctUnfav!;
        const fav = storeState.favourites.find((x) => x.itemId === id);
        if (fav) {
          await toggleFavourite(fav);
          showToast('Removed from favourites');
          renderAccountPage(root, match);
        }
      });
    });
  } else {
    body.innerHTML =
      storeState.bookings.length === 0
        ? `
      <div class="cb-panel" style="text-align:center;padding:48px 24px;">
        <div style="font-size:3rem;margin-bottom:10px;">👨‍🍳</div>
        <h2 style="font-family:'Inter',sans-serif;font-weight:800;color:var(--cb-green);margin-bottom:8px;">No chef bookings yet</h2>
        <p style="color:#666;margin-bottom:20px;">Book a private or in-house chef for your next celebration or weekly cooking.</p>
        <a href="/chefs" class="btn-primary" style="text-decoration:none;">Browse chefs</a>
      </div>
    `
        : `
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${storeState.bookings
          .map(
            (b) => `
          <div class="cb-panel" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <strong style="color:var(--cb-green);">${esc(b.bookingRef)}</strong>
                <span class="rest-pill">${esc(b.status)}</span>
                <span class="rest-pill gold">${esc(b.bookingType)}</span>
              </div>
              <div style="font-weight:700;margin-top:6px;">${esc(b.chefName)} · ${esc(b.eventDate)} (${b.guests} guests)</div>
              <div style="font-size:0.82rem;color:#777;margin-top:2px;">📍 ${esc(b.address)}</div>
            </div>
            <a href="/chefs/${esc(b.chefSlug)}" class="btn-ghost" style="padding:8px 18px;font-size:0.85rem;text-decoration:none;">View chef</a>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }
}

function renderFaqPage(root: HTMLElement): void {
  root.innerHTML = `
    ${pageHeader('Frequently Asked Questions', 'Everything you need to know about ordering, Cook It, chefs, and refunds.', '❓ Help Center')}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container" style="max-width:820px;">
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${faqs
            .map(
              (f, idx) => `
            <div class="cb-panel" id="${esc(f.id)}" style="padding:20px 24px;">
              <button type="button" class="cb-faq-q" data-faq-idx="${idx}" aria-expanded="${idx === 0}">
                <span>${esc(f.q)}</span>
                <span>${idx === 0 ? '−' : '+'}</span>
              </button>
              <div class="cb-faq-a ${idx === 0 ? 'open' : ''}">${esc(f.a)}</div>
            </div>
          `
            )
            .join('')}
        </div>
        <div style="margin-top:32px;text-align:center;">
          <a href="/contact" class="btn-primary" style="text-decoration:none;">Still need help? Contact support</a>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll('.cb-faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ans = btn.nextElementSibling as HTMLElement;
      const open = ans.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      const icon = btn.lastElementChild;
      if (icon) icon.textContent = open ? '−' : '+';
    });
  });
}

function renderLegalPage(root: HTMLElement, kind: 'terms' | 'privacy'): void {
  const isTerms = kind === 'terms';
  root.innerHTML = `
    ${pageHeader(
      isTerms ? 'Terms of Service' : 'Privacy Policy',
      'CraveBowl Technologies Ltd. · Last updated November 2026',
      '📜 Legal'
    )}
    <section class="section-cream" style="padding-top:40px;">
      <div class="container" style="max-width:820px;">
        <div class="cb-panel" style="line-height:1.75;color:#444;display:flex;flex-direction:column;gap:16px;">
          ${
            isTerms
              ? `
            <p><strong>1. Service Scope:</strong> CraveBowl connects customers in Ibadan, Lagos, and Abuja with partner kitchens, supermarkets, recipe ingredient kits, and verified private chefs.</p>
            <p><strong>2. Orders & Pay on Delivery:</strong> All prices are listed in Nigerian Naira (₦). Orders are confirmed at checkout and settled via Pay on delivery upon rider arrival.</p>
            <p><strong>3. Cancellations:</strong> Confirmed orders may be cancelled from your Account page before kitchen dispatch begins.</p>
            <p><strong>4. Chef Bookings:</strong> Chef booking requests are confirmed after availability verification with the selected chef.</p>
          `
              : `
            <p><strong>1. Information We Collect:</strong> We store your account name, email, delivery addresses, saved favourites, and order details to fulfill deliveries and maintain order history.</p>
            <p><strong>2. Authentication & Storage:</strong> Account sign-in is handled via Firebase Authentication. Your cart stays in your browser's local storage so guest browsing works seamlessly.</p>
            <p><strong>3. Your Controls:</strong> You can update your profile, delete saved addresses, or remove favourites anytime from your Account page.</p>
          `
          }
          <div>
            <a href="/contact" class="btn-ghost" style="text-decoration:none;">Questions? Contact us</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderNotFoundPage(root: HTMLElement): void {
  root.innerHTML = `
    <section class="section-cream" style="padding:88px 24px;">
      <div class="container" style="max-width:560px;text-align:center;">
        <div style="display:inline-flex;justify-content:center;margin-bottom:24px;">
          <img src="/assets/brand/crave-bowl-logo-for-light-bg.png" alt="CraveBowl" height="56" style="height:56px;width:auto;" />
        </div>
        <h1 class="font-display" style="font-size:clamp(2.2rem,5vw,3.5rem);color:var(--cb-green);margin-bottom:12px;">Empty bowl — 404</h1>
        <p style="color:#555;font-size:1rem;line-height:1.6;margin-bottom:28px;">
          We couldn't find that page. Head back home or search for jollof rice, groceries, or a chef.
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
          <a href="/" class="btn-primary" style="text-decoration:none;">Back home</a>
          <a href="/search" class="btn-ghost" style="text-decoration:none;">Search CraveBowl</a>
        </div>
      </div>
    </section>
  `;
}
