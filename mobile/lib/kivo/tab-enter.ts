/** Évite l'animation d'entrée au retour d'une fiche (back / même onglet). */
let skipTab: string | null = null;
let activeTab: string | null = null;

export function markTabDetailNavigation(tab: string) {
  skipTab = tab;
}

export function notifyTabFocused(tab: string) {
  if (activeTab !== null && activeTab !== tab) {
    if (skipTab === activeTab) {
      skipTab = null;
    }
  }
  activeTab = tab;
}

export function shouldSkipTabEnter(tab: string): boolean {
  return skipTab === tab;
}

export function finishTabEnterSkip(tab: string) {
  if (skipTab === tab) {
    skipTab = null;
  }
}
