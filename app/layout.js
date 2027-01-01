import "./globals.css";

export const metadata = {
  title: "최애도감",
  description: "애니·만화 굿즈의 매장 재고를 나누고 컬렉션을 기록하는 웹 서비스",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
