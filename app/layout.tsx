import type { Metadata } from "next";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
import { themeInitScript } from "@/lib/demo/theme";

export const metadata: Metadata = {
  title: "آنلاین تحریر | پنل مدیریت",
  description:
    "داشبورد مدیریتی فروش حضوری و آنلاین فروشگاه لوازم تحریر آنلاین تحریر",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="h-full" suppressHydrationWarning>
      <head>
        {/* قبل از اولین paint تم را ست می‌کند تا پرش روشن→تیره نداشته باشیم */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="h-full overflow-hidden font-sans antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
