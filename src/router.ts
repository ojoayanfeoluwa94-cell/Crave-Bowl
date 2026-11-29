export interface RouteMatch {
  name:
    | 'home'
    | 'restaurants'
    | 'restaurant-detail'
    | 'groceries'
    | 'supermarket-detail'
    | 'cook-it'
    | 'recipe-detail'
    | 'chefs'
    | 'chef-detail'
    | 'how-it-works'
    | 'about'
    | 'contact'
    | 'partner'
    | 'cart'
    | 'checkout'
    | 'order-detail'
    | 'search'
    | 'login'
    | 'signup'
    | 'account'
    | 'faq'
    | 'terms'
    | 'privacy'
    | 'not-found';
  params: Record<string, string>;
  query: URLSearchParams;
  pathname: string;
}

type RouteListener = (match: RouteMatch) => void;
const routeListeners = new Set<RouteListener>();

export function matchRoute(urlString?: string): RouteMatch {
  const url = urlString
    ? new URL(urlString, window.location.origin)
    : new URL(window.location.href);
  const rawPath = url.pathname.replace(/\/+$/, '') || '/';
  const query = url.searchParams;

  if (rawPath === '/') {
    return { name: 'home', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/restaurants') {
    return { name: 'restaurants', params: {}, query, pathname: rawPath };
  }
  if (rawPath.startsWith('/restaurants/')) {
    const slug = decodeURIComponent(rawPath.slice('/restaurants/'.length));
    if (slug && !slug.includes('/')) {
      return { name: 'restaurant-detail', params: { slug }, query, pathname: rawPath };
    }
  }
  if (rawPath === '/groceries') {
    return { name: 'groceries', params: {}, query, pathname: rawPath };
  }
  if (rawPath.startsWith('/groceries/')) {
    const slug = decodeURIComponent(rawPath.slice('/groceries/'.length));
    if (slug && !slug.includes('/')) {
      return { name: 'supermarket-detail', params: { slug }, query, pathname: rawPath };
    }
  }
  if (rawPath === '/cook-it') {
    return { name: 'cook-it', params: {}, query, pathname: rawPath };
  }
  if (rawPath.startsWith('/cook-it/')) {
    const slug = decodeURIComponent(rawPath.slice('/cook-it/'.length));
    if (slug && !slug.includes('/')) {
      return { name: 'recipe-detail', params: { slug }, query, pathname: rawPath };
    }
  }
  if (rawPath === '/chefs') {
    return { name: 'chefs', params: {}, query, pathname: rawPath };
  }
  if (rawPath.startsWith('/chefs/')) {
    const slug = decodeURIComponent(rawPath.slice('/chefs/'.length));
    if (slug && !slug.includes('/')) {
      return { name: 'chef-detail', params: { slug }, query, pathname: rawPath };
    }
  }
  if (rawPath === '/how-it-works') {
    return { name: 'how-it-works', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/about') {
    return { name: 'about', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/contact') {
    return { name: 'contact', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/partner') {
    return { name: 'partner', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/cart') {
    return { name: 'cart', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/checkout') {
    return { name: 'checkout', params: {}, query, pathname: rawPath };
  }
  if (rawPath.startsWith('/order/')) {
    const id = decodeURIComponent(rawPath.slice('/order/'.length));
    if (id && !id.includes('/')) {
      return { name: 'order-detail', params: { id }, query, pathname: rawPath };
    }
  }
  if (rawPath === '/search') {
    return { name: 'search', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/login') {
    return { name: 'login', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/signup') {
    return { name: 'signup', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/account') {
    return { name: 'account', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/faq') {
    return { name: 'faq', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/terms') {
    return { name: 'terms', params: {}, query, pathname: rawPath };
  }
  if (rawPath === '/privacy') {
    return { name: 'privacy', params: {}, query, pathname: rawPath };
  }
  return { name: 'not-found', params: {}, query, pathname: rawPath };
}

export function navigate(to: string, replace = false): void {
  const targetUrl = new URL(to, window.location.origin);
  const current = window.location.pathname + window.location.search + window.location.hash;
  const next = targetUrl.pathname + targetUrl.search + targetUrl.hash;
  if (current !== next) {
    if (replace) {
      window.history.replaceState({}, '', next);
    } else {
      window.history.pushState({}, '', next);
    }
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  const match = matchRoute();
  routeListeners.forEach((fn) => fn(match));
}

export function subscribeRoute(fn: RouteListener): () => void {
  routeListeners.add(fn);
  return () => routeListeners.delete(fn);
}

export function initRouter(): void {
  window.addEventListener('popstate', () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const match = matchRoute();
    routeListeners.forEach((fn) => fn(match));
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || anchor.target === '_blank' || anchor.hasAttribute('download')) {
      return;
    }
    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin) return;
    e.preventDefault();
    navigate(url.pathname + url.search + url.hash);
  });
}
