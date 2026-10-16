export const GA_ID = process.env.GA_ID ?? ''
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

// D-15 — the data layer's two named constants. NEXT_PUBLIC_USE_MOCK arrives as a string, so the
// string-to-boolean parse is itself a named decision (docs/CONVENTIONS.md (c)): only the exact
// literal 'false' selects the live branch, so an unset or malformed value can never point the app
// at the network by accident.
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false'

// The API base URL the live branch requests. BASE_URL above is this site's own origin — a
// different concern, deliberately left alone.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
