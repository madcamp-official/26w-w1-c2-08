import { Suspense } from "react";
import SharedCollection from "@/components/SharedCollection";

// 공개한 수집함. 로그인하지 않아도 볼 수 있다.
export default function SharedCollectionPage({ params }) {
  return (
    <main className="page">
      <Suspense>{params.then(({ id }) => <SharedCollection key={id} id={id} />)}</Suspense>
    </main>
  );
}
