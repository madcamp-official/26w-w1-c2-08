import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import ProfileForm from "@/components/ProfileForm";

// 내 프로필 화면: 닉네임, 칭호, 사진과 캐릭터, 땅따먹기 팀
export default function ProfilePage() {
  return (
    <main className="page">
      <h1>내 프로필</h1>
      <p className="mt-1.5 text-sub">구매 후기와 땅따먹기에 보이는 내 모습이에요.</p>
      <Suspense>
        <NeedLogin>
          <ProfileForm />
        </NeedLogin>
      </Suspense>
    </main>
  );
}
