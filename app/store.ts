import { update } from "idb-keyval";
import type { Ad } from "./catalog";
export function digits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16));
}
export function save(ad: Ad) {
  return update("ads", (ads: Ad[] = []) => [
    ad,
    ...ads.filter((a) => a.id !== ad.id),
  ]);
}
