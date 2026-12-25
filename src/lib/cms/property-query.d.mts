// Types for property-query.mjs, which stays JavaScript so the build script can
// run it in Node as it is.
import type { SanityProperty } from './property'

export declare const PROPERTY_PROJECTION: string
export declare const PROPERTIES_QUERY: string
export declare const PROPERTY_BY_ID_QUERY: string
export declare const HIDDEN: RegExp
export declare function clean<T>(value: T, key?: string, options?: { keepStega?: boolean }): T
export declare function normalizeProperty(raw: unknown, options?: { keepStega?: boolean }): SanityProperty
