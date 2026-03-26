import { Tajawal } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";
import Providers from "@/components/Providers";

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ['300', '400', '500', '700', '800', '900']
});

export const metadata = {
  title: "المنصة التعليمية | مسار التفوق",
  description: "منصة تعليمية تقدم شروحات تفصيلية، اختبارات إلكترونية، وبنوك أسئلة ذكية لمختلف التخصصات بسلاسة ووضوح.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={tajawal.className}>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
