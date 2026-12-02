import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the Marketing United type scale, so `text-caption` (size) never cancels `text-brand` (color).
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["display", "title", "heading", "body", "label", "caption"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
export const formatMXN = (n: number) => `${mxn.format(n)} MXN`;
export const formatNumber = (n: number, decimals = 0) =>
  n.toLocaleString("es-MX", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
