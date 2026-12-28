"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ArrowRight, MapPin, Phone, UserRound, Copy } from "lucide-react";
import useAds from "../../useAds";
import { money } from "../../catalog";
export default function Detail() {
  const { id } = useParams(),
    router = useRouter(),
    ads = useAds(),
    ad = ads?.find((a) => a.id === id);
  const [show, reveal] = useState(false),
    [copied, copy] = useState(""),
    [success, done] = useState(false);
  useEffect(() => {
    done(sessionStorage.getItem("published") === id);
    sessionStorage.removeItem("published");
  }, [id]);
  if (!ads) return <p>در حال بارگذاری…</p>;
  if (!ad)
    return (
      <div className="empty">
        <h2>این آگهی پیدا نشد</h2>
        <Link href="/">بازگشت به ویترین</Link>
      </div>
    );
  return (
    <>
      <Link
        className="back"
        href="/"
        onClick={(e) => {
          if (
            !success &&
            history.length > 1 &&
            sessionStorage.getItem("fromCard") === id
          ) {
            e.preventDefault();
            router.back();
          }
        }}
      >
        <ArrowRight />
        بازگشت به ویترین
      </Link>
      {success && <p className="success">آگهی شما با موفقیت منتشر شد.</p>}
      <section className="detail">
        <img src={ad.image} alt={ad.title} />
        <div>
          <span className="tag">{ad.category}</span>
          <h1>{ad.title}</h1>
          <span className="city">
            <MapPin size={18} />
            {ad.city}
          </span>
          <h2>{money(ad.price)} تومان</h2>
          <hr />
          <h3>توضیحات</h3>
          <p>{ad.description}</p>
          <hr />
          <div className="user">
            <UserRound /> فروشنده · {ad.seller}
          </div>
          {!show ? (
            <button
              id="reveal"
              className="primary wide"
              onClick={() => reveal(true)}
            >
              <Phone />
              نمایش شماره تماس
            </button>
          ) : (
            <div className="contact">
              <div className="row">
                <bdi dir="ltr">{ad.phone}</bdi>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(ad.phone);
                      copy("کپی شد");
                    } catch {
                      copy("شماره را انتخاب کنید");
                    }
                  }}
                >
                  <Copy size={17} />
                  {copied || "کپی شماره"}
                </button>
              </div>
              <small>شماره آزمایشی است. تماس نگیرید.</small>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
