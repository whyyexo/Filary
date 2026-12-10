export const PRODUCT_TOUR_KEY = "kivo_product_tour_seen";
export const PRODUCT_TOUR_PREVIEW_KEY = "kivo_product_tour_preview";

function isBrowser() {
  return typeof window !== "undefined";
}

export function hasSeenProductTour() {
  if (!isBrowser()) return true;
  try {
    return localStorage.getItem(PRODUCT_TOUR_KEY) === "1";
  } catch {
    return true;
  }
}

export function markProductTourSeen() {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(PRODUCT_TOUR_KEY, "1");
    sessionStorage.removeItem(PRODUCT_TOUR_PREVIEW_KEY);
  } catch {
    // ignore
  }
}

export function clearProductTourSeen() {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(PRODUCT_TOUR_KEY);
  } catch {
    // ignore
  }
}

export function activateProductTourPreview() {
  if (!isBrowser()) return;
  try {
    sessionStorage.setItem(PRODUCT_TOUR_PREVIEW_KEY, "1");
  } catch {
    // ignore
  }
}

export function isProductTourPreview() {
  if (!isBrowser()) return false;
  try {
    return sessionStorage.getItem(PRODUCT_TOUR_PREVIEW_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearProductTourPreview() {
  if (!isBrowser()) return;
  try {
    sessionStorage.removeItem(PRODUCT_TOUR_PREVIEW_KEY);
  } catch {
    // ignore
  }
}

export function previewTourHref() {
  return "/dashboard?tour=1";
}

/** Only opens when explicitly requested (`?tour=1` or admin preview). */
export function shouldShowProductTour(opts?: { force?: boolean }) {
  if (opts?.force) return true;
  if (isProductTourPreview()) return true;
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tour") === "1") return true;
  }
  return false;
}
