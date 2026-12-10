/**
 * Marker for code paths omitted from the public portfolio tree.
 * See SOURCE_AVAILABLE.md.
 */
export const PROPRIETARY_OMITTED =
  "Proprietary Filary core is omitted from the public portfolio source. See SOURCE_AVAILABLE.md.";

export function proprietaryNotImplemented(): never {
  throw new Error(PROPRIETARY_OMITTED);
}
