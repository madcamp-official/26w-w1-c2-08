// 팀 깃발. 팀 이름의 첫 글자를 적는다. 팀이 없으면 회색 물음표다.
export default function TeamFlag({ name, color = "#5a627a", className = "h-12 w-9" }) {
  return (
    <svg viewBox="0 0 44 56" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M6 4V54" stroke="#1b2036" strokeWidth="4" strokeLinecap="round" />
      <path d="M6 5H42L34 18L42 31H6Z" fill={color} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <text x="20" y="24.5" textAnchor="middle" fontSize="17" fontWeight="600" fill="#fff">
        {name ? [...name][0] : "?"}
      </text>
    </svg>
  );
}
