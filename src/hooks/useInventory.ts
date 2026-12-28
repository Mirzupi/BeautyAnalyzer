import { useEffect, useState } from "react";
import { Inventory, loadInventory } from "@/data/inventory";

/**
 * The EU name lists once they have loaded. Until then, and if loading fails,
 * the analysis works with the app's own database alone.
 */
export function useInventory(): Inventory | undefined {
  const [inventory, setInventory] = useState<Inventory>();

  useEffect(() => {
    let active = true;
    loadInventory()
      .then((loaded) => active && setInventory(loaded))
      .catch((error) => console.error("Ainesosaluettelon lataus epäonnistui:", error));
    return () => {
      active = false;
    };
  }, []);

  return inventory;
}
