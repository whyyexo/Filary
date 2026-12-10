/** Features blocked during beta — open {@link BetaGateModal} instead of the real flow. */
export const BETA_GATE_IDS = ["help_center"] as const;

export type BetaGateId = (typeof BETA_GATE_IDS)[number];

const GATED = new Set<string>(BETA_GATE_IDS);

export function isBetaGated(id: BetaGateId): boolean {
  return GATED.has(id);
}

/** Fallback under the dedicated beta lock banner. */
export const BETA_BANNER_GRADIENT =
  "linear-gradient(105deg, #3D3A8C 0%, #E8C56A 48%, #F2896B 100%)";

export const BETA_BANNER_SRC = "/beta/beta-locked-banner.png";
