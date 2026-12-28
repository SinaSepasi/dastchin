"use client";
import { get } from "idb-keyval";
import { useEffect, useState } from "react";
import { Ad, catalog } from "./catalog";
export default function useAds() {
  const [ads, setAds] = useState<Ad[] | null>(null);
  useEffect(() => {
    get<Ad[]>("ads")
      .then((a) => setAds([...(a || []), ...catalog]))
      .catch(() => setAds(catalog));
  }, []);
  return ads;
}
