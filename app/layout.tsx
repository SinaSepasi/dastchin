import "./globals.css";
import Header from "./header";
export const metadata = {
  title: "دست‌چین | بازار محصولات خانگی",
  description: "خرید و فروش محصولات خانگی و دست‌ساز",
  robots: { index: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html dir="rtl" lang="fa">
      <body>
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
import "./forms.css";
