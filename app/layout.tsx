import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SitePreferencesProvider } from "@/components/SitePreferences";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "بصمة — مدرسة خاصة • القرآن، التمهيدي والدعم المدرسي",
  description:
    "مدرسة تضع تعلم القرآن في المقام الأول، يليه التعليم التمهيدي من سن الرابعة ثم دروس الدعم المدرسي.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth">
      <body
        className={`${jakarta.variable} font-sans antialiased bg-slate-50 text-slate-900`}
      >
        <SitePreferencesProvider>{children}</SitePreferencesProvider>
      </body>
    </html>
  );
}
