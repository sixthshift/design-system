/** The brands ./sample-brands.css defines. Kept out of the stories file, where every named export is a story. */
export const BRANDS = ["sea", "fern", "blush"] as const;

/** The ones that turn on the pastel switch. Listed, because an empty `--brand-pastel` and an unset one read back the same. */
export const PASTEL_BRANDS: readonly string[] = ["blush"];
