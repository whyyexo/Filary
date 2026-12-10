/** Best-effort device / page context. Safe in browsers only. */
export function collectDeviceContext() {
  if (typeof window === "undefined") return {};
  const nav = navigator as Navigator & {
    connection?: {
      effectiveType?: string;
      downlink?: number;
      rtt?: number;
      saveData?: boolean;
    };
    deviceMemory?: number;
    userAgentData?: {
      mobile?: boolean;
      platform?: string;
      brands?: { brand: string; version: string }[];
    };
  };
  const conn = nav.connection;
  return {
    userAgent: nav.userAgent,
    language: nav.language,
    languages: [...(nav.languages || [])],
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    locale: Intl.DateTimeFormat().resolvedOptions().locale,
    screen: {
      w: window.screen.width,
      h: window.screen.height,
      availW: window.screen.availWidth,
      availH: window.screen.availHeight,
      dpr: window.devicePixelRatio,
      colorDepth: window.screen.colorDepth,
      pixelDepth: window.screen.pixelDepth,
      orientation: window.screen.orientation?.type,
    },
    viewport: { w: window.innerWidth, h: window.innerHeight },
    device: {
      memory: nav.deviceMemory,
      cores: nav.hardwareConcurrency,
      maxTouchPoints: nav.maxTouchPoints,
      platform: nav.platform,
      vendor: nav.vendor,
      cookieEnabled: nav.cookieEnabled,
      doNotTrack: nav.doNotTrack,
      pdfViewer: nav.pdfViewerEnabled,
      online: nav.onLine,
      mobile: nav.userAgentData?.mobile,
      uaPlatform: nav.userAgentData?.platform,
      uaBrands: nav.userAgentData?.brands,
    },
    connection: conn
      ? {
          type: conn.effectiveType,
          downlink: conn.downlink,
          rtt: conn.rtt,
          saveData: conn.saveData,
        }
      : undefined,
    page: {
      title: document.title,
      referrer: document.referrer || undefined,
      visibility: document.visibilityState,
      historyLength: window.history.length,
      href: window.location.href,
    },
  };
}
