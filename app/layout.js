import { Suspense } from "react";
import Header from "@/components/Header";
import { SessionProvider } from "@/components/Session";
import "./globals.css";

export const metadata = {
  title: "최애도감",
  description: "애니·만화 굿즈의 매장 재고를 나누고 컬렉션을 기록하는 웹 서비스",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <SessionProvider>
          <Suspense>
            <Header />
          </Suspense>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
