// 섬 대장의 이름 왼쪽에 붙는 왕관
export default function CrownIcon({ className = "size-5" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M3 7.5l4.8 4L12 4.5l4.2 7 4.8-4-1.8 11H4.8z" fill="#f2b93b" stroke="#8a5a00" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
