// Reusable utility functions shared across the whole frontend.

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// cn() merges Tailwind classes safely.
// clsx handles conditional class logic, twMerge resolves conflicting Tailwind classes
// (e.g. cn("text-red-500", condition && "text-green-500") gives the correct winner)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Formats a number as a USD currency string (e.g. 999.99 → "$999.99")
// Accepts both string and number because Prisma Decimal fields come back as strings from the API
export function formatCurrency(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

// Shortens large numbers for display (e.g. 1500 → "1.5k", 2000000 → "2.0M")
export function formatNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return value.toString();
}
