/** Local preview: shows drafts and future-dated posts. Never set in CI. */
export const PREVIEW = import.meta.env.DEV || process.env.SITE_PREVIEW === "1";
