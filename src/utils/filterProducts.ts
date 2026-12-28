// Backward-compat shim. Use src/utils/filterOBFResults.ts going forward.
import { OBFProduct } from "./obfApi";
import { ActiveAttrs, filterOBFResults } from "./filterOBFResults";

export type { ActiveAttrs };

export function filterOBFProducts(
  products: OBFProduct[],
  active: ActiveAttrs
): OBFProduct[] {
  return filterOBFResults(products, active).products;
}
