import { Do_Hyeon, IBM_Plex_Sans_KR } from "next/font/google";
import { Suspense } from "react";
import Header from "@/components/Header";
import NicknameDialog from "@/components/NicknameDialog";
import { SessionProvider } from "@/components/Session";
import "./globals.css";

// 시안의 글꼴. 제목은 도현체, 나머지는 IBM Plex Sans KR이다.
const head = Do_Hyeon({ weight: "400", variable: "--font-head", preload: false });
const body = IBM_Plex_Sans_KR({ weight: ["400", "500", "600"], variable: "--font-body", preload: false });

export const metadata = {
  title: "최애도감",
  description: "애니·만화 굿즈의 매장 재고를 나누고 컬렉션을 기록하는 웹 서비스",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko" className={`${head.variable} ${body.variable}`}>
      <body>
        <SessionProvider>
          <Suspense>
            <Header />
          </Suspense>
          {children}
          <NicknameDialog />
        </SessionProvider>
      </body>
    </html>
  );
}
