import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "筆文字フォント確認ツール",
  description: "フォント制作の進捗確認とフィードバック管理",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}