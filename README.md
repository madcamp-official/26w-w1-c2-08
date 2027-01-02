# 26w-w1-c2-08

## 공통과제 I : 웹 기반 프로젝트 (2인 1팀)

**목적:** 공통 과제를 함께 수행하며 웹 개발의 전체 흐름을 빠르게 익히고 협업에 적응하기

**결과물:** 기획부터 배포까지 완료된 웹 서비스와 관련 문서 일체

---

## 팀원

| 이름 | 학교 | GitHub | 역할 |
|---|---|---|---|
| 서현서 | 숙명여자대학교 | [tjgustj0106](https://github.com/tjgustj0106) | 도감, 시리즈 등록, 보유 표시와 완성률, 위시, 내 수집함 개발 |
| 조창연 | 한양대학교 | [cy-jo](https://github.com/cy-jo) | 로그인, 매장 재고, 구매 후기, 사진 올리기 개발, 화면 디자인 |

---

## 기획안

- **주제:** 애니·만화 굿즈가 어느 매장에 남았는지 나누고, 시리즈를 얼마나 모았는지 기록하는 웹 서비스
- **목적:** 굿즈샵은 가 보기 전에 재고를 알기 어렵고, 굿즈가 늘어나면 무엇을 가졌는지 기억하기 어렵다. 다른 팬이 본 재고를 보여주어 헛걸음을 줄이고, 산 굿즈를 한곳에 정리해 내 컬렉션을 사진과 후기로 자랑할 수 있게 한다.
- **핵심 기능:** 
  - 매장 재고: 매장에 남은 수량과 본 날짜를 올리고, 나에게 없는 굿즈가 남은 매장을 찾기
  - 가까운 매장: 내 위치에서 가까운 순서로 보거나, 근처 매장을 지도에서 한눈에 보기
  - 굿즈 도감: 굿즈 시리즈와 구성품을 사용자들이 함께 등록
  - 완성률: 가진 구성품을 표시해 시리즈를 몇 % 모았는지 확인
  - 구매 후기: 산 굿즈의 사진과 후기, 산 곳을 다른 팬과 공유
  - 땅따먹기(예정): 재고와 후기를 남겨 받은 포인트를 섬에 투자해, 좋아하는 작품 팀의 땅을 넓히기
- **예상 사용자:** 랜덤 굿즈를 시리즈로 모으고, 굿즈샵과 가챠샵을 직접 다니는 애니·만화 팬
- **사용 예시**: 전 8종 중 5종을 가진 사용자가 지역을 "홍대"로 고르고 "나에게 없는 것만"을 켠다. "가까운 순"으로 바꿔 "3개 남음, 오늘 확인" 재고를 누르고, 매장 위치를 확인한 뒤 가서 하나를 산다. 후기를 쓰면 완성률이 63%에서 75%로 오르고, 다른 팬은 그 후기를 보고 매장을 찾는다. 재고와 후기로 받은 포인트는 땅따먹기의 섬에 투자한다.
- **공개 범위**: 매장 재고와 도감은 모두에게 공개된다. 구매 후기는 글마다 공개할지 나만 볼지 정한다. 수집함을 공개하면 다른 사람은 공개한 구매 후기만 모아 볼 수 있다. 완성률과 위시는 본인만 볼 수 있다. 매장 위치는 모두에게 공개되고, 사용자의 현재 위치는 저장하지 않는다. 땅따먹기에서는 매장을 처음 찍은 사람과 섬 대장의 닉네임이 모두에게 보인다.
- **차별점**: 매장 재고와 내 완성률이 이어져 있어, 나에게 없는 굿즈가 남은 매장을 가까운 곳부터 찾을 수 있다. 정보를 나누는 일이 게임으로 이어져, 처음 온 사용자도 재고를 올릴 이유가 생긴다.
- **팀원별 역할:**
  - 팀원 1: 도감, 시리즈 등록, 보유 표시와 완성률, 위시, 내 수집함의 화면 + API
  - 팀원 2: 로그인, 매장 재고, 구매 후기, 사진 올리기의 화면 + API, 화면 디자인
  - 공통: DB 설계, 배포, 문서


### 개발 일정

| 날짜 | 개발 목표 | 문서 목표 |
|---|---|---|
| Day 1 | Git·Node.js 설치, 프로젝트 생성, 빈 페이지 배포 | 	기획안, 기능 명세서, IA 및 화면 설계서 |
| Day 2 | 테이블 생성, 예시 작품과 시리즈 입력, DB의 시리즈 목록을 배포된 사이트에 표시 | DB 스키마, API 문서 초안 |
| Day 3 | 로그인, 도감 목록·시리즈 상세, 시리즈 등록 | API 문서 수정 |
| Day 4 | 보유 표시·완성률, 재고 올리기·보기, 구매 후기 글 | API 문서 수정 |
| Day 5 | 사진 올리기, 재고 거르기, 검색, 위시, 내 수집함 | API 문서 수정 |
| Day 6 | 오류 수정, 권한 확인, 화면 크기 확인 (새 기능 추가 중단) | 실행 방법, 주요 구현 내용 |
| Day 7 | 최종 배포, 발표 | 배포 결과물, 회고 문서 |

---

## 기능 명세서

| 기능 | 설명 | 우선순위 |
|---|---|---|
| 회원가입·로그인 | 사용자는 카카오나 구글 계정으로 로그인해 어느 기기에서든 자기 기록을 이어서 볼 수 있다 | 필수 |
| 매장 재고 보기 | 사용자는 어느 매장에 몇 개가 남았는지, 언제 본 것인지 확인하고 갈지 정할 수 있다 | 필수 |
| 재고 올리기 | 사용자는 매장에서 본 수량과 날짜, 진열대 사진을 올리고, 나중에 고치거나 지울 수 있다 | 필수 |
| 재고 거르기 | 사용자는 내 작품, 분류(애니/만화/게임/기타), 굿즈 종류, 지역으로 거르고, 남아 있는 것이나 나에게 없는 것만 볼 수 있다 | 필수 |
| 도감·검색 | 사용자는 작품명, 굿즈 이름, 캐릭터명으로 시리즈를 찾을 수 있다 | 필수 |
| 시리즈 등록 | 사용자는 도감에 없는 시리즈의 사진, 구성품, 1개 가격을 직접 추가해, 다른 사용자도 무엇이 있고 얼마인지 알 수 있게 한다 | 필수 |
| 보유 표시·완성률 | 사용자는 가진 구성품을 표시하고, 몇 % 모았는지와 무엇이 없는지 확인할 수 있다 | 필수 |
| 구매 후기 | 사용자는 산 굿즈의 사진, 후기, 산 곳과 날짜를 남겨 공개하거나 나만 볼 수 있고, 나중에 고치거나 지울 수 있다 | 필수 |
| 프로필 사진 | 사용자는 프로필 사진을 올리고 바꿀 수 있고, 후기에 이름과 함께 보인다 | 선택 |
| 구매 후기 모아 보기 | 사용자는 모든 시리즈의 공개 후기를 한 화면에서 보고, 검색하거나 작품과 종류로 거르고, 그 자리에서 후기를 쓸 수 있다 | 선택 |
| 위시 | 사용자는 갖고 싶은 구성품을 하트로 표시해 두고 나중에 다시 볼 수 있다 | 필수 |
| 내 수집함 | 사용자는 모으는 시리즈, 위시, 내가 쓴 후기, 내가 올린 재고를 한곳에서 볼 수 있다 | 필수 |
| 재고 상세 | 사용자는 재고를 눌러 정가, 수량, 확인한 날과 매장 위치, 그 매장의 다른 재고를 한 화면에서 볼 수 있다 | 선택 |
| 굿즈별 검색 결과 (예정) | 사용자는 재고를 검색하면 굿즈별로 묶인 결과에서 어느 매장에 얼마나 남았는지 비교할 수 있다 | 선택 |
| 매장 위치 찍기 | 사용자는 재고를 올리면서 지도에서 매장 위치를 찍어, 다른 사용자가 찾아갈 수 있게 한다 | 선택 |
| 가까운 순 | 사용자는 매장 재고와 시리즈 상세에서 내 위치와 가까운 매장의 재고부터 볼 수 있다 | 선택 |
| 근처 매장 지도 | 사용자는 조건에 맞는 재고가 있는 매장을 네이버 지도에서 한눈에 볼 수 있다. 길찾기 연결은 예정이다 | 선택 |
| 시리즈 수정·삭제 | 사용자는 자신이 등록한 시리즈의 틀린 정보를 고치거나 지울 수 있다 | 선택 |
| 내 작품 고르기 | 사용자는 매장 재고에서 도감에 있는 작품을 내 작품에 더하거나 빼서 태그로 바로 거를 수 있다 | 선택 |
| 사진 크게 보기 | 사용자는 도감, 구성품, 재고, 후기 사진을 크게 볼 수 있다 | 선택 |
| 후기와 재고 함께 올리기 | 사용자는 후기를 쓰면서 매장에 남은 수량도 한 번에 알릴 수 있다 | 선택 |
| 도감 거르기 | 사용자는 도감에서 내 작품, 분류, 종류, 모은 상태로 시리즈를 거를 수 있다 | 선택 |
| 수집함 공개 | 사용자는 내 수집함을 공개해 다른 팬에게 구매 후기를 모아 자랑하고, 공개된 다른 사람의 후기를 모아 볼 수 있다 | 선택 |
| 카드 태그로 거르기 | 사용자는 카드의 작품·종류 태그를 눌러 같은 것만 모아 볼 수 있다 | 선택 |
| 팀과 캐릭터 고르기 (예정) | 사용자는 좋아하는 작품을 팀으로 고르고, 기본 캐릭터나 후기를 쓴 구성품을 내 캐릭터로 정할 수 있다 | 선택 |
| 포인트 받기 (예정) | 사용자는 매장 위치를 처음 찍거나, 재고를 사진과 함께 올리거나, 공개 후기를 쓰면 포인트를 받는다 | 선택 |
| 섬에 투자하기 (예정) | 사용자는 섬을 골라 포인트를 투자하고, 팀별로 나뉜 땅과 팀 순위를 볼 수 있다 | 선택 |
| 섬 이름 짓기 (예정) | 섬 대장은 자기 팀이 차지한 섬의 이름을 한 번 지을 수 있다 | 선택 |

### 세부 규칙
**작품과 도감**
- 도감은 모두에게 공개되고, 시리즈는 등록한 사람만 수정·삭제할 수 있다.
- 시리즈를 등록할 때는 작품을 이름으로 찾아 고르고, 없을 때만 새로 추가한다. 띄어쓰기나 대소문자만 다른 이름은 같은 작품으로 본다.
- 새 작품을 추가할 때는 분류를 애니, 만화, 게임, 기타 중에서 하나 이상 고른다. 분류는 작품에 한 번만 저장하며, 이미 등록된 작품의 분류는 시리즈를 등록하면서 바꿀 수 없다.
- 구성품은 쉼표나 줄바꿈으로 나누어 한 번에 적는다. 빈 이름은 버리고 같은 이름은 하나로 합친다. 숫자 하나만 적으면 그 수만큼 "1번, 2번…"을 만든다. 구성품은 100개까지 적을 수 있다.
- 시리즈 전체가 보이는 도감 사진은 꼭 넣어야 한다. 구성품 사진은 넣지 않아도 되고, 없으면 기본 캐릭터를 보여준다.
- 작품, 시리즈, 구성품은 함께 저장해, 하나가 실패하면 모두 저장하지 않는다.
- 가격은 굿즈 1개의 정가이며 비워둘 수 있다. 숫자와 단위(원/엔)를 나누어 저장하고, 비어 있으면 화면에 표시하지 않는다.
- 다른 사용자가 보유나 위시로 표시한 구성품, 다른 사용자의 후기나 재고가 있는 시리즈는 삭제할 수 없다.

**보유, 완성률, 위시, 내 작품**
- 완성률은 보유한 종류 수 ÷ 전체 종류 수로 계산한다.
- 보유와 위시는 따로 표시한다. 보유로 표시해도 위시는 사라지지 않는다.
- 내 작품에는 굿즈를 보유했거나 위시에 담았거나 직접 시리즈를 등록한 작품이 자동으로 들어간다. 매장 재고의 태그 추가 아이콘으로 직접 더하거나 뺄 수 있고, 빼도 보유와 위시 기록은 남는다.

**매장 재고**
- 시리즈, 지역, 매장 이름이 있어야 하고, 수량과 사진 중 하나 이상이 필요하다.
- 수량은 개수나 상태(많음/적음/품절)로 적는다.
- 본 날은 오늘, 어제, 다른 날 중에서 고르고, 올린 시각은 자동으로 저장한다. 미래 날짜는 고를 수 없다.
- 같은 매장의 같은 시리즈는 가장 최근에 본 정보만 보여준다. 이틀 이상 지난 정보는 흐리게 보여준다.
- 재고 정보는 모두에게 공개되고, 올린 사람만 수정·삭제할 수 있다.

**재고 상세와 검색**
- 재고를 누르면 도감이 아니라 재고 상세로 간다. 시리즈 상세는 재고 상세의 "도감에서 시리즈 보기"로 간다.
- 가격은 매장의 판매가가 아니라 도감에 등록된 정가이며, 화면에도 "정가"로 적는다.
- 매장 위치를 알면 재고 상세를 열 때 작은 지도가 함께 나온다.
- (예정) 검색어를 적으면 결과를 굿즈별로 묶어 보여준다. 도감에는 있지만 재고가 없는 굿즈도 보여주고, 재고를 올리도록 안내한다.

**매장 위치와 지도**
- 위치를 찍는 것은 선택이다. 찍지 않아도 재고를 올릴 수 있다.
- 지역과 이름이 같으면 같은 매장으로 본다. 띄어쓰기와 대소문자는 무시한다. 한 번 찍은 매장은 다시 묻지 않는다.
- 재고를 올릴 때 같은 지역에 이미 올라온 매장을 골라 이름을 채울 수 있다.
- 매장 위치는 내 위치로 저절로 찍히지 않고, 지도를 직접 눌러야 찍힌다. 집에서 올릴 때 집 주소가 저장되는 것을 막기 위해서다.
- 위치는 처음 찍은 사람만 고칠 수 있다.
- 재고는 최근에 확인한 순으로 보이고, 사용자가 "가까운 순"이나 지도를 고를 때만 현재 위치를 묻는다. 재고 상세에서는 전에 위치를 허용한 사용자에게만 거리를 보여준다.
- 현재 위치는 브라우저에서 거리를 계산할 때만 쓰고, 서버로 보내거나 저장하지 않는다. 위치를 허용하지 않으면 최근에 확인한 순으로 보여준다.
- 가까운 순에서는 품절이거나 이틀 이상 지난 정보를 뒤로 보낸다. 위치를 모르는 매장은 거리 없이, 위치를 아는 매장 다음에 보여준다.
- 거리는 직선거리다.
- 지도에도 검색과 거르기가 똑같이 적용된다. 위치를 모르는 매장은 지도에 나오지 않으므로 몇 곳인지 알려준다.
- (예정) 길찾기는 카카오맵을 연다. 위치를 알면 그 지점을, 모르면 지역과 매장 이름으로 검색한 화면을 연다.
- 지도는 네이버 지도를 쓴다. 요금이 나오지 않도록 사용자가 지도나 재고 상세를 열 때만 부르고, 한 브라우저에서 하루 200번까지만 연다. 지도를 불러오지 못해도 재고는 목록으로 볼 수 있다.

**구매 후기**
- 산 구성품을 하나 이상 고르고, 사진과 후기 중 하나 이상을 남겨야 한다. 고른 구성품은 보유로 표시되고, 그 시리즈가 내 수집함의 모으는 시리즈에 나타난다.
- 후기 저장과 보유 표시는 함께 처리해, 하나가 실패하면 둘 다 저장하지 않는다.
- 후기를 지우거나 고치면서 구성품을 빼도 보유 표시는 남는다. 보유 표시는 시리즈 상세에서 취소한다.
- 산 날짜는 정확히, 대략(연도와 달), 기억 안 남 중에서 고른다.
- 후기는 공개로 시작하며, 쓴 사람이 "나만 보기"로 바꿀 수 있다. 나만 보는 후기와 그 사진은 다른 사람이 주소로 접근해도 볼 수 없다.
- 구매 후기 화면에는 모든 시리즈의 공개 후기가 최근에 쓴 순으로 나온다. "나만 보기" 후기는 쓴 사람에게만 보인다.
- 프로필 사진은 동그랗게 보이고 누구나 볼 수 있다. 올리지 않으면 기본 그림이 나온다.
- 후기 사진이 없으면 산 구성품의 도감 사진이나 기본 캐릭터를 보여주고, 도감 사진이라고 적는다.
- 후기에서 재고를 함께 올리는 것은 공개 후기이고, 산 곳을 적었으며, 산 지 일주일 이내일 때만 할 수 있다.

**수집함 공개**
- 수집함은 비공개로 시작하며 본인만 공개 여부를 바꿀 수 있다.
- 다른 사용자가 후기를 쓴 사람의 프로필 사진이나 이름을 누르면 들어올 수 있다. 공개하지 않은 사람이면 프로필 사진과 이름만 보인다.
- 다른 사람에게는 공개한 구매 후기만 보인다. 완성률, 위시, "나만 보기" 후기는 보이지 않는다.
- 비공개 수집함의 후기 목록은 다른 사람이 주소로 접근해도 볼 수 없다. 비공개여도 공개한 후기는 시리즈 상세와 구매 후기 화면에 계속 보인다.

**땅따먹기: 팀과 포인트 (예정)**
- 구경은 누구나 할 수 있고, 투자는 로그인하고 팀을 골라야 할 수 있다.
- 도감에 있는 작품이면 무엇이든 팀이 된다. 팀은 언제든 바꿀 수 있지만, 이미 투자한 점수는 원래 팀에 남는다.
- 기본 캐릭터인 별, 여우, 버섯, 곰은 누구나 쓸 수 있다. 구매 후기를 쓰면 그 구성품도 내 캐릭터로 고를 수 있다. 언제든 바꿀 수 있다.
- 팀은 작품 이름과 색으로만 나타내고, 작품의 공식 그림이나 로고는 쓰지 않는다.
- 포인트는 아래와 같이 받는다.

| 한 일 | 포인트 |
|---|---|
| 매장 위치를 맨 처음 찍기 | 30 |
| 3일 넘게 확인되지 않은 재고를 새로 확인해 사진과 함께 올리기 | 20 |
| 그 밖의 재고를 사진과 함께 올리기 | 10 |
| 공개 구매 후기 쓰기 | 10 |

- 거짓 재고를 줄이려고 사진이 없는 재고에는 포인트를 주지 않는다.
- 같은 매장의 같은 시리즈 재고는 하루에 한 번만 포인트를 받는다. 하루에 받을 수 있는 포인트는 모두 더해 100까지다.
- 게임이 생기기 전에 올린 글도 포인트로 센다. 재고나 후기를 지우면 그만큼 포인트도 빠진다. 남은 포인트가 모자라면 투자할 수 없다.
- 매장을 맨 처음 찍은 사람의 닉네임은 재고 상세에 "첫 발견"으로 보인다.

**땅따먹기: 섬 (예정)**
- 섬은 재고의 지역과 같다. 가운데의 홍대가 37칸으로 가장 크고, 강남 24칸, 부산 20칸, 합정 18칸, 대전 12칸이다.
- 1포인트를 투자하면 어느 팀이든 똑같이 1점이 된다. 투자한 점수는 7일 동안 유지되고, 투자한 것은 되돌릴 수 없다.
- 섬의 칸은 팀 점수의 비율대로 나눈다. 나누어떨어지지 않아 남는 칸은 소수점 아래가 큰 팀부터 한 칸씩 준다. 예를 들어 20칸 섬에서 점수가 100, 60, 40이면 10칸, 6칸, 4칸이다.
- 점수가 가장 높은 팀이 1등이고, 섬에 그 팀의 깃발이 꽂힌다. 점수가 같으면 먼저 그 점수가 된 팀이 1등이다.
- 지도에는 섬마다 상위 3팀과 내 팀만 색으로 칠하고, 나머지는 회색 "그 외"로 묶는다. 섬을 누르면 모든 팀을 볼 수 있다.
- 팀 순위는 차지한 땅과 한 사람당 점수, 두 가지로 보여준다. 사람이 적은 팀도 1등을 할 수 있게 하기 위해서다.

**땅따먹기: 섬 이름 (예정)**
- 1등 팀에 있는 사람 중에서 최근 7일 동안 그 섬에 가장 많이 투자한 사람이 섬 대장이다. 팀을 옮기면 대장 자리에서도 내려온다.
- 대장의 이름 왼쪽에는 왕관이, 내 이름 옆에는 "대장!"이 붙는다.
- 새로 대장이 되면 땅따먹기에 들어왔을 때나 투자해서 1등이 된 순간에 이름 짓기 팝업이 뜬다.
- 이름은 10자까지이고 한 번 지으면 바꿀 수 없다. 욕설 같은 금지어는 서버에서 막는다.
- 같은 팀에서 대장이 바뀌면 새 대장이 다시 지을 수 있고, 그전까지는 앞 대장이 지은 이름이 보인다.
- 다른 팀이 섬을 차지하면 이름이 사라지고 새 대장이 짓는다. 섬을 되찾아도 예전 이름은 돌아오지 않는다.
- 이름이 없으면 "홍대 섬"처럼 지역 이름으로 보인다. 지도에는 섬 이름과 대장의 닉네임이 보이고, 원래 지역 이름은 섬을 누르면 볼 수 있다.

**사진**
- 사진을 올릴 때 크기를 줄이고, 사진에 담긴 위치 정보를 지운다.

---

## IA 및 화면 설계서

### 서비스 구조 (IA)

<!-- Figma 링크 또는 이미지 첨부 -->
```mermaid
flowchart TD
  A["로그인·회원가입"] --> B["매장 재고 (첫 화면)"]
  B --> C["재고 올리기"]
  B --> L["매장 지도"]
  B --> K["재고 상세"]
  K --> L
  K --> F["시리즈 상세"]
  D["도감"] --> E["시리즈 등록"]
  D --> F
  E --> F
  F --> G["구매 후기 쓰기"]
  R["구매 후기"] --> G
  R --> P["구매 후기 상세"]
  P --> F
  R --> J
  P --> J
  F --> H["시리즈 수정"]
  F --> C
  F --> L
  I["내 수집함"] --> F
  F --> J["다른 사람 수집함"]
  J --> F
  M["땅따먹기 (예정)"] --> N["팀과 캐릭터 고르기 (예정)"]
  M --> C
  B <--> M
  B <--> D
  D <--> R
  R <--> I
```

### 페이지별 화면 설계

| 페이지 | 주요 UI 요소 | 사용자 행동 | 비고 |
|---|---|---|---|
| 로그인·회원가입 | 카카오 로그인, 구글 로그인 버튼 | 누르면 가입과 로그인이 함께 된다 | 처음이면 닉네임을 정하는 창이 뜬다 |
| 매장 재고 | 검색창, 내 작품·종류 태그, 태그 추가 아이콘, 지역·분류 선택, 체크 2개, 정렬(최근에 확인한 순, 가까운 순), 목록/지도 전환, 재고 카드(수량, 태그, 매장, 거리, 본 날) | 조건을 고르고 카드를 눌러 재고 상세로 간다. 카드의 핀을 누르면 지도에서 그 매장을 본다 | 로그인 후 첫 화면 |
| 매장 재고 (지도) | 내 위치, 매장 핀(이름, 재고 수), 고른 매장의 재고 카드 | 핀을 눌러 그 매장의 재고를 본다 | 검색과 거르기는 목록과 같다 |
| 재고 상세 | 사진, 수량, 정가, 확인한 날, 올린 사람, 나에게 없는 종 수, 매장 지도와 거리, 이 매장의 다른 재고 | 매장 위치를 확인하고 매장 지도나 시리즈 상세로 간다 | 수정과 삭제는 올린 사람만 |
| 재고 올리기 | 시리즈·지역 선택, 매장 이름, 올라온 매장 고르기, 매장 위치 찍기, 수량 버튼, 본 날 버튼, 진열대 사진, 미리보기 | 본 재고를 적고 매장 위치를 찍어 올린다 | 수정할 때도 같은 화면. 지도는 버튼을 눌렀을 때만 열리고, 위치를 아는 매장이면 저장되어 있다고 알려준다 |
| 도감 | 검색창, 거르기(내 작품, 종류, 상태, 분류), 시리즈 카드(태그, 구성품 수, 가격, 완성률, 재고 있는 매장 수), 시리즈 등록 버튼 | 시리즈를 찾아 카드를 누르거나, 없으면 새로 등록한다 | 완성률은 로그인했을 때만 보인다 |
| 시리즈 등록 | 작품 이름 찾기, 분류, 굿즈 이름·종류, 1개 가격, 구성품, 구성품 미리보기와 사진, 도감 사진 | 작품을 고르고 구성품을 쉼표로 적는다 | 이미 있는 시리즈면 그 시리즈로 안내한다 |
| 시리즈 수정 | 등록 화면과 같은 입력칸, 구성품 목록, 삭제 버튼 | 틀린 정보를 고친다 | 등록한 사람만, 선택 기능 |
| 시리즈 상세 | 도감 사진, 분류, 가격, 완성률, 구성품 목록(보유, 하트), 매장 재고 목록(가까운 순, 거리), 구매 후기 | 구성품을 눌러 보유를 표시하고 후기를 읽는다 | 완성률은 본인에게만 보인다 |
| 구매 후기 | 검색창, 작품·종류 태그, 후기 카드(사진, 태그, 산 구성품, 후기, 쓴 사람의 프로필 사진과 이름), 후기 쓰기 버튼 | 다른 팬의 후기를 구경하고 카드를 눌러 후기 상세로 간다 | 로그인하지 않아도 볼 수 있다 |
| 구매 후기 상세 | 사진, 태그, 산 구성품, 후기 전체, 산 곳과 날짜, 쓴 사람의 프로필 사진과 이름 | 후기를 읽고 시리즈 상세로 간다 | 수정과 삭제는 쓴 사람만 |
| 프로필 사진 창 | 내 프로필 사진, 사진 바꾸기, 기본 그림으로 | 사진을 고르면 바로 바뀐다 | 화면 위의 내 이름을 누르면 열린다 |
| 구매 후기 쓰기 | 시리즈 선택(구매 후기 화면에서 쓸 때), 구성품 선택, 사진, 후기, 지역·산 곳, 산 날짜, 공개 설정 | 후기를 써서 올린다 | 시리즈 상세와 구매 후기 화면 안에서 열린다 |
| 내 수집함 | 공개 설정, 모으는 시리즈, 위시, 내가 쓴 후기, 내가 올린 재고 | 기록을 다시 보고 고치거나 지운다 | 본인만 볼 수 있다 |
| 다른 사람 수집함 | 프로필 사진, 이름, 공개한 구매 후기 목록 | 다른 팬의 후기를 모아 보고 시리즈 상세로 간다 | 공개하지 않은 사람은 프로필 사진과 이름만, 선택 기능 |
| 땅따먹기 (예정) | 내 캐릭터와 남은 포인트, 대장 표시, 섬 지도(팀 색 칸, 깃발, 섬 이름, 대장), 고른 섬의 팀별 땅과 점수, 투자 버튼, 포인트 받는 방법, 팀 순위 | 섬을 골라 포인트를 투자한다 | 대장이 되면 섬 이름 짓기 팝업이 뜬다 |
| 팀과 캐릭터 고르기 (예정) | 작품 찾기, 팀 목록(사람 수, 차지한 땅), 기본 캐릭터 4개와 후기를 쓴 구성품, 미리보기 | 팀과 캐릭터를 고르고 시작한다 | 나중에 바꿀 때도 같은 화면. 팀을 옮기기 전에 점수가 남는다고 알려준다 |

---

## DB 스키마

<!-- ERD 이미지 또는 테이블 정의 -->

### 테이블 목록

| 테이블명 | 설명 |
|---|---|
| profiles | 닉네임, 프로필 사진, 수집함 공개 여부. 닉네임은 공백, 보이지 않는 글자, 영어 대소문자만 다르면 같은 것으로 보고 막는다. 로그인 정보는 Supabase Auth가 따로 관리한다 |
| works | 작품 이름과 분류(애니/만화/게임/기타) |
| series | 굿즈 시리즈의 이름, 종류, 1개 가격, 도감 사진 |
| items | 시리즈에 들어 있는 구성품의 이름, 순서, 사진 |
| user_items | 사용자가 구성품에 한 보유·위시 표시 |
| favorite_works | 사용자가 내 작품에 직접 추가한 작품과, 직접 뺀 작품(hidden) |
| shops | 사용자가 지도에서 찍은 매장 위치. 재고와는 지역과 매장 이름으로 이어짐 |
| stock_reports | 매장 재고 정보(지역, 매장, 수량, 본 날, 사진) |
| reviews | 구매 후기(글, 사진, 산 곳, 산 날짜, 공개 여부) |
| review_items | 후기에서 고른 구성품 |
| game_players | (예정) 땅따먹기에서 고른 팀(작품)과 내 캐릭터(기본 캐릭터 또는 구성품) |
| investments | (예정) 누가 어느 섬에 몇 점을 투자했는지와 그때의 팀 |
| island_names | (예정) 섬 대장이 지은 섬 이름과, 다른 팀에 섬을 뺏겨 끝난 시각 |

### 주요 테이블 스키마

```mermaid
erDiagram
  works ||--o{ series : "작품의 시리즈"
  series ||--|{ items : "시리즈의 구성품"
  profiles ||--o{ user_items : "보유·위시"
  items ||--o{ user_items : "표시된 구성품"
  profiles ||--o{ favorite_works : "내 작품"
  works ||--o{ favorite_works : "추가된 작품"
  profiles ||--o{ stock_reports : "올린 재고"
  series ||--o{ stock_reports : "시리즈의 재고"
  profiles ||--o{ shops : "찍은 매장 위치"
  profiles ||--o{ reviews : "쓴 후기"
  series ||--o{ reviews : "시리즈의 후기"
  reviews ||--o{ review_items : "후기에서 고른 것"
  items ||--o{ review_items : "산 구성품"
  profiles ||--o| game_players : "팀과 캐릭터"
  works ||--o{ game_players : "고른 팀"
  items |o--o{ game_players : "내 캐릭터"
  profiles ||--o{ investments : "투자한 사람"
  works ||--o{ investments : "투자한 팀"
  profiles ||--o{ island_names : "이름을 지은 사람"
  works ||--o{ island_names : "이름을 지은 팀"
```

```sql
-- 예시
create table works (
  id bigint generated always as identity primary key,
  name text not null,
  name_key text generated always as (...) stored unique,  -- 띄어쓰기와 대소문자를 없앤 비교용 이름
  types text[] not null                                   -- 애니, 만화, 게임, 기타 중 하나 이상
);

create table series (
  id bigint generated always as identity primary key,
  work_id bigint not null references works (id),
  name text not null,
  goods_type text not null,
  price integer check (price >= 0),                       -- 비워둘 수 있음
  currency text not null default '원' check (currency in ('원', '엔')),
  photo_path text,                                        -- 도감 사진이 저장된 위치
  created_by uuid references profiles (id) on delete set null
);

create table items (
  id bigint generated always as identity primary key,
  series_id bigint not null references series (id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,                  -- 등록할 때 적은 순서
  photo_path text,                                        -- 구성품 사진. 없으면 기본 캐릭터가 나온다
  unique (series_id, name)
);

-- stock_reports의 지역과 매장 이름이 같으면 그 매장의 위치를 쓴다.
create table shops (
  id bigint generated always as identity primary key,
  region text not null,
  name text not null,
  name_key text generated always as (...) stored,         -- 띄어쓰기와 대소문자를 없앤 비교용 이름
  lat double precision not null check (lat between 33 and 39),
  lng double precision not null check (lng between 124 and 132),
  created_by uuid references profiles (id) on delete set null,
  unique (region, name_key)
);

create table user_items (
  user_id uuid not null references profiles (id) on delete cascade,
  item_id bigint not null references items (id),
  status text not null check (status in ('owned', 'wish')),
  wished boolean not null default false,                  -- 하트. 보유해도 남는다
  primary key (user_id, item_id)                          -- 구성품 하나에 한 줄
);

-- 아래 세 테이블은 만들 예정이다.
create table game_players (
  user_id uuid primary key references profiles (id) on delete cascade,
  work_id bigint not null references works (id),           -- 팀
  item_id bigint references items (id) on delete set null, -- 내 캐릭터로 고른 구성품. 없으면 basic을 쓴다
  basic text not null default '별' check (basic in ('별', '여우', '버섯', '곰')),
  created_at timestamptz not null default now()
);

create table investments (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles (id) on delete cascade,
  work_id bigint not null references works (id),
  region text not null,                                   -- 섬
  points integer not null check (points > 0),
  created_at timestamptz not null default now()           -- 7일이 지난 것은 점수에 넣지 않는다
);

create table island_names (
  id bigint generated always as identity primary key,
  region text not null,
  work_id bigint not null references works (id),
  name text not null check (char_length(trim(name)) between 1 and 10),
  created_by uuid references profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  ended_at timestamptz                                    -- 다른 팀이 섬을 차지한 시각. 비어 있는 이름만 보인다
);
```

---

## API 문서

| Method | Endpoint | 설명 | 요청 | 응답 | 인증 |
|---|---|---|---|---|---|
| GET | `/api/me` | 로그인한 사람의 정보 | 없음 | `{ user: { id, nickname, photo_path, collection_public, works, auto_work_ids, owned_item_ids, wish_item_ids, series_ids } }`. `auto_work_ids`는 내 작품에 저절로 들어간 작품, 로그인하지 않았으면 `{ user: null }` | 선택 |
| PUT | `/api/me` | 수집함 공개 여부나 프로필 사진 바꾸기 | `{ collection_public }` 또는 `{ photo_path }`. `photo_path`가 `null`이면 기본 그림 | `{ id }` | 로그인 |
| GET | `/api/collection/:id` | 프로필과 공개한 수집함. 이름, 프로필 사진, 공개 후기만 | 없음 | `{ nickname, photo_path, is_public, mine, reviews }`. 공개하지 않았으면 `reviews`가 `null` | 선택 |
| GET | `/api/series` | 도감의 시리즈 목록 | 없음 | `{ series: [{ id, name, goods_type, price, currency, photo_path, works, items }] }` | 없음 |
| POST | `/api/series` | 시리즈 등록. 작품이 없으면 함께 만듦 | `{ work_name, types, name, goods_type, price, currency, photo_path, items: [{ name, photo_path }] }` | `{ id }` | 로그인 |
| GET | `/api/works` | 도감에 있는 작품 목록 | 없음 | `{ works: [{ id, name, types }] }` | 선택 |
| PUT | `/api/series/:id` | 시리즈 수정. `id`가 없는 구성품은 새로 더하고, 목록에 없는 구성품은 지운다 | `{ name, goods_type, price, currency, items: [{ id, name, photo_path }] }` | `{ id }` | 등록한 사람 |
| DELETE | `/api/series/:id` | 시리즈와 사진 삭제. 내 표시, 후기, 재고도 함께 지운다 | 없음 | `{ id }` | 등록한 사람 |
| PUT | `/api/favorites/:id` | 작품을 내 작품에 더하기. 저절로 들어간 작품은 `hidden: true`로 뺀다 | `{ hidden }` | `{ id }` | 로그인 |
| DELETE | `/api/favorites/:id` | 직접 더한 작품 빼기 | 없음 | `{ id }` | 로그인 |
| PUT | `/api/series/:id/photo` | 도감 사진 올리기·바꾸기 | `{ photo_path }` | `{ id }` | 등록한 사람 |
| PUT | `/api/items/:id/status` | 구성품의 보유와 위시 표시. 둘 다 `false`면 표시를 지운다 | `{ owned, wished }` | `{ id }` | 로그인 |
| GET | `/api/stock` | 매장 재고 목록. 같은 매장의 같은 시리즈는 최근 것만 | `?series=번호` 그 시리즈만, `?mine=1` 내가 올린 것 전부 | `{ stock: [{ id, series_id, region, shop_name, quantity, level, photo_path, photo_url, seen_on, created_at, nickname, series, mine, spot }] }`. `spot`은 매장 위치 `{ id, lat, lng }`이고 아직 안 찍었으면 `null` | 선택 |
| POST | `/api/stock` | 재고 올리기 | `{ series_id, region, shop_name, quantity, level, seen_on, photo_path, spot }`. `spot`은 지도에서 찍은 매장 위치 `{ lat, lng }`이고 없어도 됨 | `{ id }` | 로그인 |
| GET | `/api/stock/:id` | 재고 하나와, 같은 매장에 있는 다른 시리즈의 재고 | 없음 | `{ stock, others: [...] }` | 선택 |
| PUT | `/api/stock/:id` | 재고 수정 | 재고 올리기와 같음 | `{ id }` | 올린 사람 |
| DELETE | `/api/stock/:id` | 재고와 사진 삭제 | 없음 | `{ id }` | 올린 사람 |
| GET | `/api/shops` | 재고가 올라온 매장과 위치가 저장된 매장 | 없음 | `{ shops: [{ id, region, name, lat, lng, mine }] }`. 위치를 아직 안 찍은 매장은 `lat`과 `lng`가 `null` | 선택 |
| GET | `/api/reviews` | 구매 후기 목록. 공개 후기와 내 후기만 | 없으면 모든 시리즈, `?series=번호` 그 시리즈만, `?mine=1` 내가 쓴 것 전부 | `{ reviews: [{ id, user_id, series_id, body, photo_path, photo_url, region, shop_name, bought_precision, bought_on, is_public, created_at, nickname, profile_photo, series, items, mine }] }`. `user_id`는 쓴 사람의 프로필(`/collection/번호`)로 가는 데 쓴다 | 선택 |
| GET | `/api/reviews/:id` | 구매 후기 하나. 다른 사람의 "나만 보기" 후기는 404 | 없음 | `{ review }` | 선택 |
| POST | `/api/reviews` | 후기 쓰기. 산 구성품을 보유로 표시하고, 재고도 함께 올릴 수 있음 | `{ series_id, item_ids, body, photo_path, region, shop_name, bought_precision, bought_on, is_public, stock_quantity, stock_level }` | `{ id }` | 로그인 |
| PUT | `/api/reviews/:id` | 후기 수정 | 후기 쓰기와 같음. 재고는 함께 올릴 수 없음 | `{ id }` | 쓴 사람 |
| DELETE | `/api/reviews/:id` | 후기와 사진 삭제. 보유 표시는 남음 | 없음 | `{ id }` | 쓴 사람 |
| GET | `/api/game` | (예정) 섬마다 팀별 점수와 땅, 내 포인트 | 없음 | `{ islands: [{ region, size, name, captain, captain_is_me, can_name, teams: [{ work_id, name, points, cells }] }], teams: [{ work_id, name, people, points, cells }], me: { work_id, item_id, basic, points, first_count, character } }`. `can_name`은 내가 지금 이름을 지을 수 있는지이고, `name`과 `captain`은 없으면 `null`이다. 로그인하지 않았으면 `me`가 `null`, 팀을 고르지 않았으면 `me.work_id`가 `null` | 선택 |
| PUT | `/api/game/player` | (예정) 팀과 캐릭터 고르기. 바꿀 때도 같음 | `{ work_id, item_id, basic }`. 구성품을 고르면 `item_id`, 기본 캐릭터면 `basic`에 이름을 보냄 | `{ id }` | 로그인 |
| POST | `/api/game/investments` | (예정) 섬에 투자하기 | `{ region, points }` | `{ id }` | 로그인 |
| POST | `/api/game/names` | (예정) 섬 이름 짓기. 대장마다 한 번 | `{ region, name }` | `{ id }` | 섬 대장 |

- 요청과 응답은 JSON이다. 실패하면 `{ message: "안내 글" }`과 상태 코드를 보낸다. 400은 잘못된 입력, 401은 로그인 필요, 403은 권한 없음, 404는 없거나 내 것이 아님, 409는 중복이거나 다른 곳에서 사용 중, 500은 서버 오류다.
- 인증이 "선택"이면 로그인하지 않아도 볼 수 있고, 로그인하면 내 글인지(`mine`)도 알 수 있다.
- `level`은 많음, 적음, 품절 중 하나이고, `quantity`와 함께 보낼 수 없다.
- 시리즈를 등록할 때 시리즈의 `photo_path`는 꼭 있어야 하고, 구성품의 `photo_path`와 `price`는 비워도 된다.
- 거리는 브라우저에서 계산하므로 사용자의 현재 위치를 받는 API는 없다.
- 남은 포인트는 따로 저장하지 않고 "받은 포인트 - 투자한 포인트"로 계산한다. 투자할 때는 DB 함수 하나에서 남은 포인트를 확인하고 저장해, 동시에 눌러도 가진 것보다 많이 쓸 수 없게 한다.
- `bought_precision`은 `day`(정확히), `month`(대략), `unknown`(기억 안 남) 중 하나다.
- 로그인과 사진 파일 올리기는 이 API를 거치지 않고 브라우저에서 Supabase Auth와 Storage로 바로 보낸다. 사진은 올린 뒤 받은 위치(`photo_path`)만 API로 보낸다.

---

## 배포 결과물

- **서비스 URL:** https://biaslist-iota.vercel.app/stock
- **시연 영상:** (선택)

### 실행 방법

Node.js와 Supabase 프로젝트가 필요하다.

1. Supabase의 SQL Editor에서 `supabase` 폴더의 파일을 `schema.sql`, `seed.sql`, `reviews-and-photos.sql`, `keep-wish.sql`, `create-series.sql`, `edit-series.sql`, `hide-works.sql`, `add-shops.sql`, `profile-photos.sql`, `game.sql`, `unique-nickname.sql` 순서로 한 번씩 실행한다. `seed.sql`은 연습용 예시 데이터라 건너뛰어도 된다.
2. 아래 "로그인 설정"을 한다.
3. 아래 명령을 실행한다.

```bash
# 환경 설정: 만든 파일에 Supabase 주소와 Publishable key, 네이버 지도 Client ID를 적는다
cp .env.example .env.local

# 의존성 설치
npm install

# 실행
npm run dev
```

4. http://localhost:3000/stock 에 접속한다.

### 로그인 설정

카카오와 구글의 비밀 값(Client Secret)은 Supabase 대시보드에만 넣는다. 코드와 `.env.local`에는 적지 않는다.

1. 카카오디벨로퍼스에서 앱을 만들어 카카오 로그인을 켜고, 동의항목에서 닉네임을 켠다. 이메일은 받지 않는다.
2. 구글 클라우드에서 웹 애플리케이션용 OAuth 클라이언트를 만든다.
3. 두 곳의 Redirect URI에 `https://<Supabase 프로젝트 ID>.supabase.co/auth/v1/callback`을 등록한다.
4. Supabase의 Authentication > Sign In / Providers에서 Kakao와 Google을 켜고 각각의 ID와 Secret을 넣는다. Kakao는 "Allow users without an email"도 켠다.
5. Supabase의 Authentication > URL Configuration에서 Redirect URLs에 `http://localhost:3000/**`와 `https://<배포 주소>/**`를 넣는다.
6. 두 로그인이 되는 것을 확인하고 Confirm email을 켠 뒤 Email을 끈다. 그러지 않으면 남의 이메일로 가입하거나 바꿔 적을 수 있다.

### 환경 변수

| 이름 | 값 | 필요 여부 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 주소 | 필수 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Publishable key | 필수 |
| `NEXT_PUBLIC_NAVER_MAP_KEY_ID` | 네이버 클라우드 Maps의 Client ID. Client Secret은 쓰지 않는다 | 선택 |
| `NEXT_PUBLIC_MAP_OFF` | `1`로 두면 지도를 모두 끈다 | 선택 |

- 배포할 때는 Vercel의 Environment Variables에도 같은 값을 넣고 다시 배포한다.
- 네이버 클라우드의 Web 서비스 URL에는 `http://localhost`와 배포 주소를 등록한다. 포트 번호는 적지 않는다.

### 기술 스택

| 분류 | 사용 기술 |
|---|---|
| Frontend | Next.js (React), JavaScript, Tailwind CSS |
| Backend | Next.js Route Handler |
| Database | Supabase (PostgreSQL) |
| Deployment | Vercel |
| 기타 | Supabase Auth(카카오·구글 로그인), Supabase Storage, GitHub, 네이버 클라우드 Maps(지도) |

---

## 회고 문서

> [KPT 방법론 참고](https://velog.io/@habwa/%EB%8B%A8%EA%B8%B0-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%ED%9A%8C%EA%B3%A0-KPT-%EB%B0%A9%EB%B2%95%EB%A1%A0)

### Keep — 잘 된 점, 다음에도 유지할 것

-
-
-

### Problem — 아쉬웠던 점, 개선이 필요한 것

- supabase 무료 모델이라 보안인증메일 전송에 제한이 있기에, 이대로 상용화를 한다면 보안상 문제가 있음.
-
-

### Try — 다음번에 시도해볼 것

-
-
-

### 팀원별 소감

**팀원 1:**

> 

**팀원 2:**

> 

---

## 참고 자료

- [SDD(스펙 주도 개발) 이해하기](https://news.hada.io/topic?id=21338)
- [Software Design Document Best Practices](https://www.atlassian.com/work-management/project-management/design-document)
- [IA 정보구조도 작성 방법](https://brunch.co.kr/@nyonyo/7)
- [기획자 화면설계서 작성법](https://brunch.co.kr/@soup/10)
- [Figma 와이어프레임 가이드](https://www.figma.com/ko-kr/resource-library/what-is-wireframing/)
- [무료 Figma 와이어프레임 키트](https://www.figma.com/ko-kr/templates/wireframe-kits/)
- [와이어프레임 실전](https://www.elancer.co.kr/blog/view?seq=164)
- [ERD/DB 설계 총정리](https://inpa.tistory.com/entry/DB-%F0%9F%93%9A-%EB%8D%B0%EC%9D%B4%ED%84%B0-%EB%AA%A8%EB%8D%B8%EB%A7%81-%EA%B0%9C%EB%85%90-ERD-%EB%8B%A4%EC%9D%B4%EC%96%B4%EA%B7%B8%EB%9E%A8)
- [API 명세서 작성 가이드라인](https://velog.io/@sebinChu/BackEnd-API-%EB%AA%85%EC%84%B8%EC%84%9C-%EC%9E%91%EC%84%B1-%EA%B0%80%EC%9D%B4%EB%93%9C-%EB%9D%BC%EC%9D%B8)
- [좋은 README 작성하는 방법](https://velog.io/@sabo/good-readme)
- [단기 프로젝트 회고 KPT 방법론](https://velog.io/@habwa/%EB%8B%A8%EA%B8%B0-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%ED%9A%8C%EA%B3%A0-KPT-%EB%B0%A9%EB%B2%95%EB%A1%A0)
