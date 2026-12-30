import { pdf } from "@react-pdf/renderer";
import React from "react";
import { InvoicePDF } from "@/app/invoice/components/InvoicePDF";
import { KNOWN_LOGOS } from "@/components/wallet/DynamicFinLogo";
import type { PaymentMethod } from "@/lib/types/invoice";
import { svgToPngDataUrl } from "@/lib/utils/logoImage";

/**
 * Bank and e-wallet logos are saved as a slug ("bca") and drawn as SVG on the
 * page, which the PDF can't do. A logo that fails keeps its slug, and the PDF
 * then prints the first letters of the name.
 */
const withPrintableLogo = async (method: PaymentMethod): Promise<PaymentMethod> => {
  const svg = method.logo && KNOWN_LOGOS[method.logo];
  if (!svg) return method;
  try {
    return { ...method, logo: await svgToPngDataUrl(svg) };
  } catch (error) {
    console.warn("Failed to draw payment logo for the PDF:", error);
    return method;
  }
};

/**
 * Exports a professional vector-based PDF using @react-pdf/renderer.
 * @param invoice The invoice data object.
 * @param fileName The name of the output PDF file.
 */
export const downloadInvoicePDF = async (invoice: any, fileName: string) => {
  try {
    const paymentMethods = await Promise.all((invoice.paymentMethods ?? []).map(withPrintableLogo));
    const doc = <InvoicePDF invoice={{ ...invoice, paymentMethods }} />;
    const asBlob = await pdf(doc).toBlob();
    
    // Create a link and trigger download
    const url = URL.createObjectURL(asBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to generate professional PDF:", error);
    throw error;
  }
};
