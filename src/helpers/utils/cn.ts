import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Merges class names and resolves Tailwind conflicts (mobile: heroui-native's `cn`)
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
