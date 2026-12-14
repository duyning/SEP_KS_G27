// No vacancy TTL. A source event or foreground reconciliation invalidates the snapshot.
let version=0;
export const publicCatalogVersion=()=>version;
export const invalidatePublicCatalog=()=>++version;
