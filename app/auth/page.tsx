"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { digits } from "../store";
import { HouseHeart, ArrowLeft } from "lucide-react";
export default function Auth() {
  const router = useRouter();
  const [phone, P] = useState(""),
    [name, N] = useState(""),
    [code, C] = useState(""),
    [step, S] = useState(false),
    [known, K] = useState(false),
    [error, E] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!step) {
      if (!/^09[0-9]{9}$/.test(phone))
        return E("شماره ۱۱ رقمی وارد کنید که با ۰۹ شروع شود.");
      const user = localStorage.getItem("user:" + phone);
      K(!!user);
      N(user || "");
      S(true);
      E("");
      return;
    }
    if (!name.trim()) return E("نام نمایشی را بنویسید.");
    if (code !== "1234") return E("کد درست نیست. کد آزمایشی ۱۲۳۴ است.");
    localStorage.setItem("user:" + phone, name.trim());
    localStorage.setItem("display", name.trim());
    localStorage.setItem("mobile", phone);
    const next = new URLSearchParams(location.search).get("next") || "/";
    router.replace(
      next === "new"
        ? "/new"
        : /^\/(?:ads\/[a-zA-Z0-9-]+)?(?:\?.*)?$/.test(next)
          ? next
          : "/",
    );
  }
  return (
    <form className="panel auth" onSubmit={submit}>
      <HouseHeart size={46} />
      <h1>
        {step
          ? known
            ? "خوش برگشتی، " + name
            : "تکمیل ثبت‌نام"
          : "ورود یا ثبت‌نام"}
      </h1>
      {!step ? (
        <>
          <p>برای شروع، یک شماره نمونه وارد کن.</p>
          <label>
            شماره موبایل
            <input
              id="phone"
              dir="ltr"
              inputMode="numeric"
              placeholder="09120000000"
              autoComplete="off"
              maxLength={11}
              value={phone}
              onChange={(e) => P(digits(e.target.value))}
            />
          </label>
          <small>نسخه تمرینی است. پیامکی ارسال نمی‌شود.</small>
        </>
      ) : (
        <>
          <button
            type="button"
            className="edit"
            onClick={() => {
              S(false);
              C("");
              E("");
            }}
          >
            {phone} · اصلاح شماره
          </button>
          {!known && (
            <label>
              نام نمایشی
              <input
                id="name"
                maxLength={25}
                value={name}
                onChange={(e) => N(e.target.value)}
                placeholder="مثلاً نازنین"
              />
            </label>
          )}
          <label>
            کد تأیید
            <input
              id="code"
              dir="ltr"
              inputMode="numeric"
              maxLength={4}
              value={code}
              onChange={(e) => C(digits(e.target.value))}
            />
          </label>
          <p className="tag">کد آزمایشی ۱۲۳۴</p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button type="submit" className="primary wide">
        {step ? "تأیید و ادامه" : "ادامه"}
        <ArrowLeft />
      </button>
    </form>
  );
}
