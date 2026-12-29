import { apiClient } from "./api/client";
import { API_ENDPOINTS } from "./constants";

export interface ReceiptItem {
  name: string;
  price: number;
  quantity: number;
}

export interface AdditionalCharge {
  label: string;
  amount: number;
}

export interface ReceiptScanResult {
  merchant_name: string | null;
  items: ReceiptItem[];
  tax: number | null;
  service_charge: number | null;
  discount: number | null;
  additional_charges: AdditionalCharge[];
  total_amount: number | null;
  [key: string]: any; // Allow for extra fields from API
}

/** Buckets a scanReceipt failure for analytics (bill_scan_completed error_type) */
export const classifyScanError = (
  err: unknown,
): "quota_limit" | "ai_failed" | "network" | "unknown" => {
  const e = err as { status?: number } | null;
  if (!e) return "unknown";
  if (e.status === 429) return "quota_limit";
  if (typeof e.status === "number") return "ai_failed";

  // Walk the cause chain (scanReceipt wraps errors and keeps the original as cause)
  let current: unknown = err;
  for (let depth = 0; current && depth < 4; depth++) {
    // fetch() rejects with a TypeError when the request never reaches the server
    if (current instanceof TypeError) return "network";
    // A 5xx/timeout page that is not JSON makes response.json() throw before
    // apiClient can attach the status, so the server answered but failed
    if (current instanceof SyntaxError) return "ai_failed";
    current = (current as { cause?: unknown }).cause;
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "network";
  return "unknown";
};

export const scanReceipt = async (
  base64OrUrl: string,
): Promise<ReceiptScanResult> => {
  try {
    let base64DataUrl = base64OrUrl;

    // If it's a URL (starts with http or /uploads), convert to base64 data URL
    if (!base64OrUrl.startsWith("data:")) {
      try {
        const response = await fetch(base64OrUrl);
        const blob = await response.blob();
        base64DataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (err) {
        console.error("Failed to convert image URL to base64:", err);
        throw new Error(
          "Gagal memproses file struk dari link penyimpanan. Silakan coba unggah atau ambil foto ulang.",
          { cause: err },
        );
      }
    }

    // 1. Extract mime type and base64 data
    const matches = base64DataUrl.match(/^data:(.+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error("Invalid image format. Please capture a new photo.");
    }
    const mimeType = matches[1];
    const base64Image = matches[2];

    // 2. Call the external API using apiClient (handles auth)
    const data = await apiClient.request<any>(API_ENDPOINTS.GEMINI_SCAN, {
      method: "POST",
      body: JSON.stringify({
        mime_type: mimeType,
        base64Image: base64Image,
      }),
    });

    // 3. Handle different response formats
    let rawTaxonomy = data;

    // Handle extraction from string (legacy/common LLM baggage)
    const text = data.text || data.result;
    if (typeof text === "string") {
      const jsonMatch = text.match(/\{[\s\S]*\}/) || text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          rawTaxonomy = JSON.parse(jsonMatch[0]);
        } catch (e) {
          console.error("Failed to parse extracted JSON", e);
        }
      }
    }

    // 4. Normalize to the new Taxonomy structure or return as-is
    if (Array.isArray(rawTaxonomy)) {
      return {
        merchant_name: null,
        items: rawTaxonomy.map((item: any) => ({
          name: (item.name || item.item || "Unknown Item") as string,
          price: parseInt(
            (item.total || item.amount || item.price || "0")
              .toString()
              .replace(/[^\d]/g, ""),
            10,
          ),
          quantity: 1,
        })),
        tax: null,
        service_charge: null,
        discount: null,
        additional_charges: [],
        total_amount: null,
      };
    }

    // Helper to safely parse numeric fields that may arrive as strings (e.g. "-19,650")
    const parseNumericField = (value: any): number | null => {
      if (value === null || value === undefined) return null;
      const str = value.toString().trim();
      if (str === "") return null;
      const isNegative = str.startsWith("-");
      const digits = str.replace(/[^\d]/g, "");
      if (!digits) return null;
      const num = parseInt(digits, 10);
      return isNegative ? -num : num;
    };

    // Clean up items in the object if they exist
    if (rawTaxonomy.items && Array.isArray(rawTaxonomy.items)) {
      rawTaxonomy.items = rawTaxonomy.items.map((item: any) => ({
        name: (item.name || item.item || "Unknown Item") as string,
        price: parseInt(
          (item.total || item.amount || item.price || "0")
            .toString()
            .replace(/[^\d]/g, ""),
          10,
        ),
        quantity: item.quantity || 1,
      }));
    }

    // Normalize numeric summary fields (API may return them as strings)
    rawTaxonomy.tax = parseNumericField(rawTaxonomy.tax);
    rawTaxonomy.service_charge = parseNumericField(rawTaxonomy.service_charge);
    rawTaxonomy.discount = parseNumericField(rawTaxonomy.discount);
    rawTaxonomy.total_amount = parseNumericField(
      rawTaxonomy.total_amount ?? rawTaxonomy.total,
    );

    // Normalize additional_charges (e.g. "pembulatan", "biaya parkir", "PB1")
    rawTaxonomy.additional_charges = Array.isArray(rawTaxonomy.additional_charges)
      ? rawTaxonomy.additional_charges
          .map((c: any) => ({
            label: (c?.label || c?.name || "Biaya Lain").toString(),
            amount: parseNumericField(c?.amount),
          }))
          .filter((c: AdditionalCharge) => c.amount !== null && c.amount !== 0)
      : [];

    return rawTaxonomy as ReceiptScanResult;
  } catch (error: any) {
    console.error("AI Scan Error:", error);
    // Keep the HTTP status (e.g. 429 guest quota) and the original error so
    // callers can tell a quota limit from an AI failure or a network drop
    const wrapped = new Error(error.message || "Terjadi kesalahan saat scanning.") as Error & {
      status?: number;
      cause?: unknown;
    };
    wrapped.status = error?.status;
    wrapped.cause = error;
    throw wrapped;
  }
};
