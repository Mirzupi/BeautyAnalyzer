import { Capacitor } from "@capacitor/core";
import { BarcodeScanner } from "@capacitor-mlkit/barcode-scanning";
import { getByBarcode, OBFProduct } from "./obfApi";

export const isNativeBarcodeAvailable = () => Capacitor.isNativePlatform();

/**
 * Open the native camera scanner and resolve with the scanned code.
 * Returns null if the user cancelled or permission was denied.
 * Throws on unexpected errors so the caller can show a toast.
 */
export async function scanBarcode(): Promise<string | null> {
  if (!isNativeBarcodeAvailable()) {
    throw new Error("Native scanner not available on web");
  }
  const { camera } = await BarcodeScanner.requestPermissions();
  if (camera !== "granted") return null;

  document.body.classList.add("scanner-active");
  try {
    const { barcodes } = await BarcodeScanner.scan();
    return barcodes.length > 0 ? barcodes[0].rawValue : null;
  } finally {
    document.body.classList.remove("scanner-active");
  }
}

/** Look up a product on Open Beauty Facts by barcode. */
export async function fetchOBFProduct(barcode: string): Promise<OBFProduct | null> {
  const code = barcode.trim();
  if (!code) return null;
  return getByBarcode(code);
}
