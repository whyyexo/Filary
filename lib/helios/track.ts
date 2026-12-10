export function trackHelios(name: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  void import("@/lib/helios/sdk")
    .then(({ getHelios }) => {
      getHelios()?.track(name, properties);
    })
    .catch(() => {
      // never break mutations
    });
}
