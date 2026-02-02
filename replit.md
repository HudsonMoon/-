# 전북 미래혁신 포럼 (Jeonbuk Future Innovation Forum)

## 프로젝트 개요
전북특별자치도의 피지컬 AI, 반도체, 신재생에너지 산업 발전을 위한 O2O 하이브리드 정책 참여 플랫폼입니다.

### 핵심 기능
- **홈**: 배너 슬라이더, 실시간 지표(투자목표, 일자리, 기업), 빠른 메뉴, 최신 제안 피드
- **아고라**: 카테고리별 정책 토론(반도체/AI, 에너지/인프라, 농생명/스마트팜 등), 제안 작성, 좋아요
- **행사**: 오프라인 포럼 일정, 참가 신청, 지난 행사 아카이브
- **인사이트**: 지역별 발전 전략(새만금, 전주, 익산, 완주, 진안), 로드맵, 포럼 역할
- **멤버**: 전문가 네트워크, 검색, 프로필 카드
- **마이페이지**: 기여도 포인트, 활동 내역, 관심 키워드
- **관리자**: 행사 및 공지사항 관리 (관리자 전용)

## 기술 스택
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn/UI, Wouter (라우팅)
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **State Management**: TanStack Query
- **Authentication**: Replit Auth (OpenID Connect)

## 프로젝트 구조
```
client/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── navigation.tsx  # 상단/하단 네비게이션 (로그인/로그아웃)
│   │   └── ui/                  # Shadcn 컴포넌트
│   ├── hooks/
│   │   └── use-auth.ts          # 인증 훅
│   ├── pages/
│   │   ├── home.tsx            # 메인 페이지
│   │   ├── agora.tsx           # 아고라 (토론/제안)
│   │   ├── events.tsx          # 행사 일정
│   │   ├── insight.tsx         # 인사이트
│   │   ├── members.tsx         # 멤버
│   │   ├── profile.tsx         # 마이페이지
│   │   └── admin.tsx           # 관리자 페이지
│   └── App.tsx                 # 메인 앱 라우터
server/
├── db.ts                       # 데이터베이스 연결
├── storage.ts                  # 스토리지 인터페이스
├── routes.ts                   # API 라우트
├── auth.ts                     # Replit Auth 설정
├── seed.ts                     # 시드 데이터
└── index.ts                    # 서버 엔트리포인트
shared/
└── schema.ts                   # 데이터 스키마 (Drizzle)
```

## 데이터 모델
- **users**: 사용자 정보 (email, firstName, lastName, profileImageUrl, isAdmin, organization, expertise, bio, points)
- **sessions**: 세션 관리 (Replit Auth)
- **posts**: 정책 제안 게시글 (제목, 내용, 카테고리, 좋아요, 조회수, 첨부파일)
- **postLikes**: 좋아요 추적 (visitorId 기반, 1인 1회 제한)
- **comments**: 댓글
- **events**: 오프라인 행사 (제목, 설명, 날짜, 장소, 정원)
- **eventRegistrations**: 행사 참가 신청
- **announcements**: 공지사항 (관리자용, isPopup 필드로 팝업 설정)
- **dismissedAnnouncements**: 팝업 닫기 추적 (visitorId 기반)
- **resources**: 자료실 (제목, 설명, 유형, 카테고리, 파일정보, 조회수, 다운로드수)

## API 엔드포인트

### 공개 API
- `GET /api/users` - 사용자 목록
- `GET /api/posts` - 게시글 목록
- `GET /api/posts/:id` - 게시글 상세 (조회수 자동 증가)
- `POST /api/posts` - 게시글 작성 (첨부파일 포함)
- `POST /api/posts/:id/like` - 좋아요 (visitorId 필요)
- `POST /api/posts/:id/unlike` - 좋아요 취소 (visitorId 필요)
- `GET /api/posts/:id/liked` - 좋아요 여부 확인 (visitorId 쿼리)
- `GET /api/events` - 행사 목록
- `POST /api/event-registrations` - 행사 참가 신청
- `GET /api/announcements` - 공지사항 목록
- `GET /api/announcements/popup` - 팝업 공지사항 목록 (visitorId로 필터링)
- `POST /api/announcements/:id/dismiss` - 팝업 닫기 (visitorId 필요)
- `GET /api/resources` - 자료실 목록 (활성 자료만)
- `GET /api/resources/:id` - 자료 상세 (조회수 자동 증가)
- `POST /api/resources/:id/download` - 다운로드 카운터 증가

### 파일 업로드 API
- `POST /api/uploads/request-url` - 프리사인드 URL 요청
- `GET /objects/uploads/:objectId` - 업로드된 파일 조회/다운로드

### 인증 API
- `GET /api/auth/user` - 현재 로그인 사용자
- `GET /api/login` - 로그인 (Replit Auth)
- `GET /api/logout` - 로그아웃 (홈으로 리다이렉트)
- `GET /api/callback` - OAuth 콜백

### 관리자 API (isAdmin=true 필요)
- `POST /api/admin/events` - 행사 생성
- `PUT /api/admin/events/:id` - 행사 수정
- `DELETE /api/admin/events/:id` - 행사 삭제
- `GET /api/admin/announcements` - 모든 공지사항 (비활성 포함)
- `POST /api/admin/announcements` - 공지사항 생성
- `PUT /api/admin/announcements/:id` - 공지사항 수정
- `DELETE /api/admin/announcements/:id` - 공지사항 삭제
- `GET /api/admin/resources` - 모든 자료 (비활성 포함)
- `POST /api/admin/resources` - 자료 생성
- `PUT /api/admin/resources/:id` - 자료 수정
- `DELETE /api/admin/resources/:id` - 자료 삭제

## 인증 시스템
- Replit Auth (OpenID Connect) 기반
- 세션 기반 인증 (express-session)
- 로그인/로그아웃 버튼이 네비게이션에 표시
- 로그아웃 시 홈페이지로 리다이렉트
- 관리자는 isAdmin=true인 사용자만 관리자 페이지 접근 가능

## 개발 명령어
- `npm run dev` - 개발 서버 실행
- `npm run db:push` - 데이터베이스 스키마 푸시

## 파일 업로드 규칙
- 최대 **10개** 파일 첨부 가능
- 파일당 최대 **30MB** 크기 제한
- 게시글 내용 최대 **5,000자** 제한
- 지원 형식: 문서, 이미지, PDF 등 다양한 형식

## 최근 변경사항 (2026-02-02)
- **홈페이지 개편**: 중기 발전 계획과 포럼 역할 섹션 추가
  - "2026-2029 중기 발전 계획" 4개년 로드맵 카드
  - "포럼의 4대 핵심 역할" (Think-Tank, Watchdog, PR, Advocacy)
- **인사이트 페이지 전면 개편**: 5대 거점 삼성/현대 구분 명확화
  - 삭제: 중기 발전 계획, 포럼 역할, KPI 섹션
  - **새만금**: RE100 에너지 허브 + 레거시 반도체 + 하이퍼스케일 DC
    - 🔵 **삼성전자**: 레거시 공정(성숙 노드) + 패키징·테스트 Fab
      - ※ 2나노 첨단 공정은 익산(Solid Fab)에 별도 구축
    - 🟠 **현대차그룹**: 1GW 하이퍼스케일 데이터센터 (14.0조원 투자)
    - ⚡ 7GW RE100 전력 인프라 (태양광 3GW + 해상풍력 4GW)
    - 총 투자 **19조원+** (새만금 단지)
  - **익산**: 🔵 삼성 2나노 첨단 Fab (Solid Fab) + 🟠 현대 로봇 NPU
    - 🔵 **삼성전자**: 2나노(SF2) 첨단 공정 메인 Fab (2029년 말 양산 시작)
      - 화강암반 기반 → 진동 리스크 제로 (TSMC 경쟁 우위)
      - 법인세 5년 면제 → 약 5~8조원 세제 혜택
    - 🟠 **현대차그룹**: 로봇 전용 NPU 팹 (2029년 목표)
    - 총 투자 **15조원+**, 일자리 **5,000개+**
  - **전주**: Global Physical AI City (🔵 삼성 연구센터 + 🟠 현대 Living Lab)
    - 🔵 삼성-전북대 반도체 공동연구센터
    - 🟠 휴머노이드 로봇 50대+ 실증
  - **완주**: 🟠 현대 피지컬 AI 플랫폼 & 수소 허브 (내용 유지)
    - 수소 특화 국가산단 63.6만㎡
    - 보스턴다이내믹스 로봇 공장 후보지
  - **진안**: 🟠 현대 AI 학습센터 (100MW, 1.4조원) + 국방 실증단지
    - 용담호 수열 냉각 PUE 1.2
    - 새만금-진안 데이터센터 이원화 전략
  - 추가: "5대 거점 연계 시너지" End-to-End 밸류체인 다이어그램
- **GitHub 저장소 연결**: https://github.com/HudsonMoon/jeonbuk-future-innovation-forum
- **전략 문서 자료실 등록**: 9개의 핵심 전략 문서가 자료실에 업로드됨
  - 전주 발전방안 v3.0 (전략문서)
  - Physical AI City 공약 제안서 (전략문서)
  - 현대자동차그룹 전략적 투자 제안서 (투자제안)
  - 현대자동차그룹 비전2045 프레젠테이션 (투자제안)
  - 삼성전자 전북 하이브리드 클러스터 브리핑 (투자제안)
  - 진안군 방산 실증 단지 제안 (방산)
  - 진안 Defense AI 제안서 영문 (방산)
  - 전북 미래혁신 포럼 앱 개발 기획서 (기획문서)
  - 전북 미래혁신 정책포럼 설립 전략서 (전략문서)

## 변경사항 (2026-02-01)
- **좋아요 토글 기능**: 1인 1회 제한, 같은 게시글 다시 클릭하면 좋아요 취소
  - visitorId 기반으로 로그인/비로그인 사용자 모두 지원
  - 좋아요 상태에 따른 아이콘 시각적 피드백 (색상 변경)
- **팝업 공지사항**: 관리자가 설정한 팝업이 홈페이지에 표시
  - 관리자 페이지에서 "홈페이지 팝업으로 표시" 옵션으로 설정
  - 사용자가 닫으면 다시 표시되지 않음 (visitorId로 추적)
  - 여러 팝업이 있으면 순서대로 하나씩 표시
- **자료실 기능 추가**: 관리자가 문서/동영상/사진을 업로드하고 관리할 수 있는 자료실 기능
  - 최대 100MB 파일 업로드 지원
  - 유형별 필터링 (전체/문서/동영상/사진)
  - 조회수/다운로드 카운터 자동 집계
  - 활성/비활성 상태 관리
- **파일 첨부 기능 추가**: 게시글에 최대 10개 파일 첨부 가능 (30MB/파일)
- **조회수 기능 추가**: 게시글 상세 조회 시 자동 증가
- **게시글 상세 페이지 추가**: 첨부파일 다운로드, 좋아요 기능
- **내용 길이 제한**: 5,000자 제한 및 실시간 카운터 표시
- Replit Auth 통합 완료
- 관리자 페이지 추가 (행사/공지사항/자료실 관리)
- 사용자 스키마 업데이트 (firstName, lastName, email, isAdmin)
- 공지사항 테이블 추가
- 세션 테이블 추가
- 멤버/프로필 페이지 새 스키마 적용
- 로그아웃 시 홈으로 리다이렉트
