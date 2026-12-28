import type { IngredientInfo } from "@/data/ingredients";

/**
 * The EU's official lists of cosmetic ingredient names (about 27 000), built
 * by scripts/build_inventory.py. They tell what an ingredient is and what it
 * is used for, but not whether it is a concern, so every entry is marked as
 * not assessed.
 */
export type Inventory = ReadonlyMap<string, IngredientInfo>;

interface InventoryFile {
  functions: string[];
  /** Function numbers ("12,40", with "a" for animal origin) → names. */
  groups: Record<string, string[]>;
}

const ANIMAL_WEIGHT = 2;

/** Lower-case letters and digits only: "Coco-Betaine" → "cocobetaine". */
export const inventoryKey = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

function describe(functions: string[], animal: boolean) {
  const parts: string[] = [];
  if (functions.length > 0) {
    const list = functions.slice(0, 3).join(", ");
    parts.push(`${list[0].toUpperCase()}${list.slice(1)}.`);
  }
  if (animal) parts.push("Voi olla eläinperäinen.");
  return parts.join(" ") || "Nimi on EU:n luettelossa.";
}

export function parseInventory(file: InventoryFile): Inventory {
  const inventory = new Map<string, IngredientInfo>();
  for (const [key, names] of Object.entries(file.groups)) {
    const animal = key.endsWith("a");
    const functions = key
      .replace("a", "")
      .split(",")
      .filter(Boolean)
      .map((n) => file.functions[Number(n)]);
    const description = describe(functions, animal);
    for (const name of names) {
      inventory.set(inventoryKey(name), {
        name,
        categories: animal ? ["animal"] : [],
        weight: animal ? ANIMAL_WEIGHT : 0,
        description,
        function: functions.join(", ") || undefined,
        unassessed: true,
      });
    }
  }
  return inventory;
}

let loading: Promise<Inventory> | undefined;

/** Loaded on demand and kept, because the file is large. */
export function loadInventory(): Promise<Inventory> {
  loading ??= import("./inventory.json")
    .then((m) => parseInventory(m.default as unknown as InventoryFile))
    .catch((error) => {
      loading = undefined;
      throw error;
    });
  return loading;
}
