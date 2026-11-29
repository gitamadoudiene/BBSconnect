import { unstable_cache, revalidatePath as nextRevalidatePath, revalidateTag } from "next/cache";

/**
 * Storefront data cache. Every visitor used to trigger the same catalogue
 * queries; cached reads keep the database (and its free-plan transfer quota)
 * out of the hot path. Anything the back-office changes calls
 * `invalidateCatalog()` — directly or through `revalidatePath` below — so edits
 * still show up at once. The time limit is only a safety net.
 *
 * Results pass through JSON: Date fields come back as strings.
 */
export const CATALOG_TAG = "catalog";

export function cachedQuery<A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, revalidate = 600) {
  return unstable_cache(fn, ["catalog", key], { tags: [CATALOG_TAG], revalidate });
}

export function invalidateCatalog() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
}

/** Drop-in for next/cache's revalidatePath that also clears the storefront cache. */
export function revalidatePath(...args: Parameters<typeof nextRevalidatePath>) {
  invalidateCatalog();
  nextRevalidatePath(...args);
}
