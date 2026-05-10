import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge tailwind classes with clsx
 * @param {...*} inputs - Class inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

