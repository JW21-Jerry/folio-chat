import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Folio Chat — 대화형 개발자 포트폴리오",
  description:
    "채용 담당자가 AI 챗봇에게 물어보면서 개발자의 프로젝트를 빠르게 파악할 수 있는 대화형 포트폴리오 웹 서비스",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
