import { kivoPalette } from './colors';
import { kivoLightSemantic } from './semantic-colors';

export { kivoPalette };
export { kivoLightSemantic, kivoDarkSemantic } from './semantic-colors';
export type { KivoSemanticColors } from './semantic-colors';
export { kivoSpacing, kivoRadii, kivoTypography } from './tokens';

/** Tokens sémantiques clairs — défaut statique (préférer `useKivoColors()`). */
export const kivoColors = kivoLightSemantic;
