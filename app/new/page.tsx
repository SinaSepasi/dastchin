"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, ArrowLeft, Check, PenLine } from "lucide-react";
import { Ad, categories, money } from "../catalog";
import { digits, save } from "../store";
export default function Create() {
  const router = useRouter();
  const [ad, set] = useState<Ad | null>(null),
    [preview, show] = useState(false),
    [busy, lock] = useState(false),
    [error, E] = useState(""),
    [bad, B] = useState("");
  const saving = useRef(false);
  useEffect(() => {
    const seller = localStorage.getItem("display"),
      phone = localStorage.getItem("mobile");
    if (!seller || !phone) {
      router.replace("/auth?next=new");
      return;
    }
    set({
      id: crypto.randomUUID(),
      title: "",
      city: "",
      price: 0,
      category: "",
      image: "",
      description: "",
      seller,
      phone,
    });
  }, [router]);
  if (!ad) return <p>در حال بررسی حساب…</p>;
  function change(p: Partial<Ad>) {
    set((a) => a && { ...a, ...p });
    E("");
    B("");
  }
  function fail(id: string, msg: string) {
    B(id);
    E(msg);
    document.getElementById(id)?.focus();
  }
  async function image(file?: File) {
    if (!file) return;
    if (
      !["image/jpeg", "image/webp", "image/png"].includes(file.type) ||
      file.size > 5242880
    )
      return fail("photo", "تصویر JPG، PNG یا WebP تا ۵ مگابایت انتخاب کن.");
    lock(true);
    try {
      const img = new Image();
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      img.src = data;
      await img.decode();
      change({ image: data });
    } catch {
      fail("photo", "تصویر قابل خواندن نیست. تصویر دیگری انتخاب کن.");
    } finally {
      lock(false);
    }
  }
  async function publish() {
    if (!ad || saving.current) return;
    saving.current = true;
    lock(true);
    try {
      await save(ad);
      sessionStorage.setItem("published", ad.id);
      router.replace("/ads/" + ad.id);
    } catch {
      E("ذخیره انجام نشد. فضای مرورگر را بررسی کن و دوباره تلاش کن.");
      lock(false);
      saving.current = false;
    }
  }
  function warn(id: string) {
    return bad === id ? <small role="alert">{error}</small> : null;
  }
  return (
    <section className="editor">
      <div className="row">
        <h1>{preview ? "پیش‌نمایش آگهی" : "ثبت آگهی"}</h1>
        <span className="tag">{preview ? "مرحله ۲ از ۲" : "مرحله ۱ از ۲"}</span>
      </div>
      {preview ? (
        <div className="panel">
          <div className="detail">
            <img alt={ad.title} src={ad.image} />
            <div>
              <span className="tag">{ad.category}</span>
              <h2>{ad.title}</h2>
              <p>{ad.city}</p>
              <b>{money(ad.price)} تومان</b>
              <p>{ad.description}</p>
            </div>
          </div>
          <hr />
          <p>
            اطلاعات عمومی فروشنده · {ad.seller} · {ad.phone}
          </p>
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            <button
              disabled={busy}
              onClick={() => {
                show(false);
                E("");
              }}
            >
              <PenLine size={18} />
              اصلاح
            </button>
            <button
              id="publish"
              disabled={busy}
              onClick={publish}
              className="primary"
            >
              <Check />
              انتشار آگهی
            </button>
          </div>
        </div>
      ) : (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ad.image)
              return fail("photo", "یک تصویر برای آگهی انتخاب کن.");
            if (!ad.title.trim()) return fail("title", "عنوان محصول را بنویس.");
            if (!ad.category) return fail("category", "دسته را انتخاب کن.");
            if (!ad.city.trim()) return fail("city", "نام شهر را وارد کن.");
            if (!ad.price) return fail("price", "قیمت باید بیشتر از صفر باشد.");
            if (!ad.description.trim())
              return fail("description", "توضیحات کوتاهی درباره محصول بنویس.");
            show(true);
            scrollTo(0, 0);
          }}
        >
          <label className="upload">
            <input
              id="photo"
              type="file"
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                image(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {ad.image ? (
              <img src={ad.image} alt="عکس انتخابی" />
            ) : (
              <ImagePlus size={32} />
            )}
            <div>
              {ad.image ? "تغییر عکس" : "افزودن عکس محصول"}
              <small>JPG، PNG یا WebP تا ۵ مگابایت</small>
            </div>
          </label>
          {warn("photo")}
          <label>
            عنوان آگهی
            <input
              id="title"
              placeholder="مثلاً کوکی شکلاتی خانگی"
              maxLength={70}
              value={ad.title}
              onChange={(e) => change({ title: e.target.value })}
            />
            {warn("title")}
          </label>
          <div className="pair">
            <label>
              دسته‌بندی
              <select
                id="category"
                value={ad.category}
                onChange={(e) => change({ category: e.target.value })}
              >
                <option value="">انتخاب دسته</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {warn("category")}
            </label>
            <label>
              شهر
              <input
                id="city"
                placeholder="نام شهر"
                maxLength={32}
                value={ad.city}
                onChange={(e) => change({ city: e.target.value })}
              />
              {warn("city")}
            </label>
          </div>
          <label>
            قیمت به تومان
            <input
              id="price"
              inputMode="numeric"
              placeholder="۰"
              value={ad.price ? money(ad.price) : ""}
              onChange={(e) => {
                const s = digits(e.target.value).replace(/[٬,]/g, "");
                if (/^\d{0,12}$/.test(s)) change({ price: Number(s) });
              }}
            />
            {warn("price")}
          </label>
          <label>
            توضیحات
            <textarea
              id="description"
              rows={3}
              maxLength={1200}
              value={ad.description}
              placeholder="مواد اولیه، اندازه یا شرایط تحویل را بنویس…"
              onChange={(e) => change({ description: e.target.value })}
            />
            {warn("description")}
          </label>
          <button disabled={busy} className="primary wide" type="submit">
            پیش‌نمایش آگهی <ArrowLeft />
          </button>
        </form>
      )}
    </section>
  );
}
