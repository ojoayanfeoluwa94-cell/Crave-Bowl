import { recipes } from './data';
import { subscribeAuth, testConnection } from './firebase';
import {
  type BeforeInstallPromptEvent,
  openCityModal,
  openPwaModal,
  renderCartDrawer,
  renderCityUI,
  renderNavbarAuth,
  showToast,
  updateCartBadge,
  wireGlobalDelegatedActions,
} from './components';
import { hydrateHomeView, renderHomeFoodCards, renderPage } from './pages';
import { type RouteMatch, initRouter, matchRoute, navigate, subscribeRoute } from './router';
import { handleAuthChanged, setDrawerOpen, storeState, subscribeStore } from './store';

let currentMatch: RouteMatch = matchRoute();
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let homeActiveCat = 'all';

function updateActiveNavLinks(match: RouteMatch): void {
  const path = match.pathname;
  document.querySelectorAll('.nav-links .nav-link').forEach((el) => {
    const href = el.getAttribute('href') || '';
    const active = href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
    el.classList.toggle('active', active);
  });

  document.querySelectorAll('.mobile-nav .mobile-nav-btn').forEach((el) => {
    const key = (el as HTMLElement).dataset.mobileRoute || '';
    let active = false;
    if (key === 'home') active = path === '/';
    else if (key === 'explore') active = path.startsWith('/search') || path.startsWith('/restaurants') || path.startsWith('/groceries');
    else if (key === 'orders') active = path === '/account' && match.query.get('tab') === 'orders';
    else if (key === 'account') active = path === '/account' && match.query.get('tab') !== 'orders';
    el.classList.toggle('active', active);
  });
}

function setupRevealObserver(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.classList.add('visible');
    } else {
      observer.observe(el);
    }
  });
}

async function handleRouteChange(match: RouteMatch): Promise<void> {
  currentMatch = match;
  updateActiveNavLinks(match);
  await renderPage(match);
  if (match.name === 'home') {
    setupRevealObserver();
  }
}

function wireHomeAndShellControls(): void {
  // Hero search form -> /search?q=...
  const heroSearchForm = document.getElementById('hero-search-form') as HTMLFormElement | null;
  const heroSearchInput = document.getElementById('hero-search-input') as HTMLInputElement | null;
  heroSearchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = (heroSearchInput?.value || '').trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  });

  // Home category chips
  document.querySelectorAll('#cat-chips [data-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#cat-chips [data-cat]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      homeActiveCat = (chip as HTMLElement).dataset.cat || 'all';
      renderHomeFoodCards(homeActiveCat);
    });
  });

  // Navbar & mobile cart buttons
  document.getElementById('cart-btn')?.addEventListener('click', () => setDrawerOpen(true));
  document.getElementById('mobile-cart-btn')?.addEventListener('click', () => setDrawerOpen(true));

  // Location pill
  document.getElementById('loc-pill')?.addEventListener('click', () => openCityModal());

  // Location pill scroll visibility on home
  window.addEventListener('scroll', () => {
    const pill = document.getElementById('loc-pill');
    if (!pill) return;
    if (window.scrollY > 100 || currentMatch.name !== 'home') {
      pill.style.display = 'flex';
    } else {
      pill.style.display = 'none';
    }
  });

  // PWA install prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e as BeforeInstallPromptEvent;
  });
  document.getElementById('pwa-install-btn')?.addEventListener('click', () => {
    openPwaModal(deferredInstallPrompt);
  });

  // Newsletter form
  const newsForm = document.getElementById('newsletter-form') as HTMLFormElement | null;
  const newsEmail = document.getElementById('newsletter-email') as HTMLInputElement | null;
  const newsMsg = document.getElementById('newsletter-msg') as HTMLElement | null;
  newsForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (newsEmail?.value || '').trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      if (newsMsg) {
        newsMsg.textContent = '⚠️ Please enter a valid email address.';
        newsMsg.style.color = '#F8B84E';
      }
      showToast('⚠️ Please enter a valid email');
      return;
    }
    try {
      await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (newsEmail) newsEmail.value = '';
      if (newsMsg) {
        newsMsg.textContent = '🎉 Subscribed! Welcome to CraveBowl.';
        newsMsg.style.color = '#F8B84E';
      }
      showToast('🎉 Subscribed! Welcome to CraveBowl.');
    } catch {
      showToast('Could not subscribe right now. Please try again.');
    }
  });
}

function boot(): void {
  testConnection();
  initRouter();
  wireGlobalDelegatedActions(recipes, () => {
    if (currentMatch.name === 'account') {
      renderPage(currentMatch);
    }
  });
  wireHomeAndShellControls();

  subscribeStore(() => {
    updateCartBadge();
    renderCartDrawer();
    renderNavbarAuth();
    renderCityUI();
  });

  subscribeRoute((match) => {
    const pill = document.getElementById('loc-pill');
    if (pill) {
      pill.style.display = match.name !== 'home' || window.scrollY > 100 ? 'flex' : 'none';
    }
    handleRouteChange(match);
  });

  let prevUid: string | null | undefined = undefined;
  let prevVerified: boolean | undefined = undefined;
  subscribeAuth(async (user) => {
    await handleAuthChanged(user);
    const nextUid = user?.uid || null;
    const nextVerified = user?.emailVerified || false;
    if (prevUid !== nextUid || prevVerified !== nextVerified) {
      prevUid = nextUid;
      prevVerified = nextVerified;
      if (
        currentMatch.name === 'account' ||
        currentMatch.name === 'checkout' ||
        currentMatch.name === 'login' ||
        currentMatch.name === 'signup' ||
        currentMatch.name === 'order-detail'
      ) {
        renderPage(currentMatch);
      }
    }
  });

  // Initial sync render
  updateCartBadge();
  renderCartDrawer();
  renderNavbarAuth();
  renderCityUI();
  hydrateHomeView();
  handleRouteChange(currentMatch);
}

boot();
