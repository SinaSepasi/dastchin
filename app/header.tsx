"use client";
import Link from "next/link";
import { HouseHeart, UserRound, Plus, Heart, Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export default function Header() {
  const path = usePathname(),
    router = useRouter();
  const [name, setName] = useState(""),
    [q, setQ] = useState("");
  useEffect(() => {
    const sync = () => {
      setName(localStorage.getItem("display") || "");
      setQ(new URLSearchParams(location.search).get("q") || "");
    };
    sync();
    window.addEventListener("filters", sync);
    return () => window.removeEventListener("filters", sync);
  }, [path]);
  function search(s: string) {
    setQ(s);
    if (path === "/") {
      const u = new URL(location.href);
      s ? u.searchParams.set("q", s) : u.searchParams.delete("q");
      history.replaceState(null, "", u);
      window.dispatchEvent(new Event("filters"));
    }
  }
  return (
    <header>
      <div className="shell">
        <Link
          href="/"
          className="brand"
          onClick={() => {
            if (path === "/") {
              history.replaceState(null, "", "/");
              window.dispatchEvent(new Event("filters"));
              scrollTo(0, 0);
            }
          }}
        >
          <HouseHeart size={36} />
          دست‌چین
        </Link>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (path !== "/") router.push("/?q=" + encodeURIComponent(q));
            else document.getElementById("items")?.scrollIntoView();
          }}
        >
          <button aria-label="جست‌وجو">
            <Search />
          </button>
          <input
            type="search"
            aria-label="جست‌وجو"
            placeholder="جست‌وجوی محصول یا شهر…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {q && (
            <button
              type="button"
              aria-label="پاک کردن"
              onClick={() => search("")}
            >
              <X />
            </button>
          )}
        </form>
        <Link
          className="saved"
          href="/?saved=1"
          aria-label="ذخیره‌ها"
          onClick={(e) => {
            if (path === "/") {
              e.preventDefault();
              history.replaceState(null, "", "/?saved=1");
              window.dispatchEvent(new Event("filters"));
            }
          }}
        >
          <Heart />
        </Link>
        {name ? (
          <button
            className="user"
            onClick={() => {
              localStorage.removeItem("display");
              localStorage.removeItem("mobile");
              setName("");
              location.assign("/");
            }}
          >
            <UserRound />
            <span>{name} · </span>خروج
          </button>
        ) : (
          <Link
            className="user"
            href="/auth"
            onClick={(e) => {
              if (path === "/auth") return;
              e.preventDefault();
              router.push(
                "/auth?next=" +
                  encodeURIComponent(location.pathname + location.search),
              );
            }}
          >
            <UserRound />
            ورود<span> / ثبت‌نام</span>
          </Link>
        )}
        <Link className="primary" href="/new">
          <Plus />
          ثبت آگهی
        </Link>
      </div>
    </header>
  );
}
