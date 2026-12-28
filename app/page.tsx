"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  MapPin,
  ArrowLeft,
  Wheat,
  SlidersHorizontal,
  SearchX,
  Flower2,
} from "lucide-react";
import { categories, money } from "./catalog";
import useAds from "./useAds";
import { digits } from "./store";
const norm = (s: string) =>
  digits(s).trim().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s‌]/g, "");
export default function Home() {
  const ads = useAds();
  const [params, set] = useState(new URLSearchParams()),
    [liked, like] = useState<string[]>([]),
    [sort, order] = useState("");
  useEffect(() => {
    const sync = () => set(new URLSearchParams(location.search));
    sync();
    like(JSON.parse(localStorage.getItem("liked") || "[]"));
    window.addEventListener("filters", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("filters", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  const q = params.get("q") || "",
    cat = params.get("cat"),
    city = params.get("city") || "",
    saved = params.has("saved");
  const cities = new Map<string, string>();
  for (const a of ads || []) cities.set(norm(a.city), a.city.trim());
  if (city && !cities.has(norm(city))) cities.set(norm(city), city);
  function filter(c = "", reset = false, key = "cat") {
    const p = reset ? new URLSearchParams() : new URLSearchParams(params);
    c ? p.set(key, c) : p.delete(key);
    history.replaceState(null, "", "/" + (p.size ? "?" + p : ""));
    window.dispatchEvent(new Event("filters"));
  }
  const items = ads?.filter(
    (a) =>
      (!cat || a.category === cat) &&
      (!city || norm(a.city) === norm(city)) &&
      (!saved || liked.includes(a.id)) &&
      norm(a.title + a.city).includes(norm(q)),
  );
  if (sort) items?.sort((a, b) => (a.price - b.price) * Number(sort));
  return (
    <>
      {!q && !saved && !cat && !city && (
        <section className="hero">
          <div>
            <div className="eyebrow">
              <Wheat />
              از آشپزخانه‌های محلی
            </div>
            <h1>
              شیرینیِ خانه،
              <br />
              با دست‌های شما
            </h1>
            <button className="primary" onClick={() => filter(categories[0])}>
              دیدن شیرینی‌ها <ArrowLeft />
            </button>
          </div>
          <Flower2 className="flower" />
        </section>
      )}
      <nav aria-label="دسته‌ها">
        {["", ...categories].map((c) => (
          <button
            key={c}
            aria-pressed={(cat || "") === c}
            onClick={() => filter(c)}
          >
            {c || "همه محصولات"}
          </button>
        ))}
      </nav>
      <div className="row" id="items">
        <h2>
          {saved
            ? "ذخیره‌های من"
            : q
              ? "نتایج جست‌وجو"
              : cat || "تازه‌ترین آگهی‌ها"}
        </h2>
        <div className="filters">
          <label className="sort location" data-active={!!city}>
            <MapPin size={18} />
            <select
              aria-label="فیلتر شهر"
              value={norm(city)}
              onChange={(e) => filter(e.target.value, false, "city")}
            >
              <option value="">همه شهرها</option>
              {[...cities]
                .sort((a, b) => a[1].localeCompare(b[1], "fa"))
                .map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
            </select>
          </label>
          <label className="sort">
            <SlidersHorizontal size={17} />
            <select
              aria-label="مرتب‌سازی"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option value="">جدیدترین</option>
              <option value="1">ارزان‌ترین</option>
              <option value="-1">گران‌ترین</option>
            </select>
          </label>
        </div>
      </div>
      {(saved || cat || q || city) && (
        <button className="clear" onClick={() => filter("", true)}>
          نمایش همه آگهی‌ها ←
        </button>
      )}
      {!ads ? (
        <p>در حال دریافت آگهی‌ها…</p>
      ) : items?.length ? (
        <div className="grid">
          {items.map((a) => (
            <article key={a.id}>
              <Link
                className="card"
                onClick={() => sessionStorage.setItem("fromCard", a.id)}
                href={"/ads/" + a.id}
              >
                <img src={a.image} alt={a.title} />
                <strong>{a.title}</strong>
                <b>
                  {money(a.price)} <small>تومان</small>
                </b>
                <span>
                  <MapPin size={15} />
                  {a.city}
                </span>
              </Link>
              <button
                aria-label={"ذخیره " + a.title}
                aria-pressed={liked.includes(a.id)}
                className="heart"
                onClick={() => {
                  const l = liked.includes(a.id)
                    ? liked.filter((i) => i !== a.id)
                    : [...liked, a.id];
                  localStorage.setItem("liked", JSON.stringify(l));
                  like(l);
                }}
              >
                <Heart size={20} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <section className="empty">
          <SearchX />
          <h2>
            {saved && !q && !cat && !city
              ? "هنوز آگهی ذخیره نکردی"
              : "آگهی پیدا نشد"}
          </h2>
          <button className="primary" onClick={() => filter("", true)}>
            بازگشت به ویترین
          </button>
        </section>
      )}
    </>
  );
}
