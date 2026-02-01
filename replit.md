# 전북 미래 연결 (Jeonbuk Future Link)

## 프로젝트 개요
전북특별자치도의 피지컬 AI, 반도체, 신재생에너지 산업 발전을 위한 O2O 하이브리드 정책 참여 플랫폼입니다.

### 핵심 기능
- **홈**: 배너 슬라이더, 실시간 지표(투자목표, 일자리, 기업), 빠른 메뉴, 최신 제안 피드
- **아고라**: 카테고리별 정책 토론(반도체/AI, 에너지/인프라, 농생명/스마트팜 등), 제안 작성, 좋아요
- **행사**: 오프라인 포럼 일정, 참가 신청, 지난 행사 아카이브
- **인사이트**: 지역별 발전 전략(새만금, 전주, 익산, 완주, 진안), 로드맵, 포럼 역할
- **멤버**: 전문가 네트워크, 검색, 프로필 카드
- **마이페이지**: 기여도 포인트, 활동 내역, 관심 키워드

## 기술 스택
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn/UI, Wouter (라우팅)
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **State Management**: TanStack Query

## 프로젝트 구조
```
client/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── navigation.tsx  # 상단/하단 네비게이션
│   │   └── ui/                  # Shadcn 컴포넌트
│   ├── pages/
│   │   ├── home.tsx            # 메인 페이지
│   │   ├── agora.tsx           # 아고라 (토론/제안)
│   │   ├── events.tsx          # 행사 일정
│   │   ├── insight.tsx         # 인사이트
│   │   ├── members.tsx         # 멤버
│   │   └── profile.tsx         # 마이페이지
│   └── App.tsx                 # 메인 앱 라우터
server/
├── db.ts                       # 데이터베이스 연결
├── storage.ts                  # 스토리지 인터페이스
├── routes.ts                   # API 라우트
├── seed.ts                     # 시드 데이터
└── index.ts                    # 서버 엔트리포인트
shared/
└── schema.ts                   # 데이터 스키마 (Drizzle)
```

## 데이터 모델
- **users**: 사용자 정보 (이름, 소속, 전문분야, 포인트)
- **posts**: 정책 제안 게시글 (제목, 내용, 카테고리, 좋아요)
- **comments**: 댓글
- **events**: 오프라인 행사 (제목, 설명, 날짜, 장소, 정원)
- **eventRegistrations**: 행사 참가 신청

## API 엔드포인트
- `GET /api/users` - 사용자 목록
- `GET /api/posts` - 게시글 목록
- `POST /api/posts` - 게시글 작성
- `POST /api/posts/:id/like` - 좋아요
- `GET /api/events` - 행사 목록
- `POST /api/event-registrations` - 행사 참가 신청

## 개발 명령어
- `npm run dev` - 개발 서버 실행
- `npm run db:push` - 데이터베이스 스키마 푸시

## 최근 변경사항 (2026-02-01)
- 초기 MVP 개발 완료
- 6개 페이지 구현 (홈, 아고라, 행사, 인사이트, 멤버, 프로필)
- PostgreSQL 데이터베이스 연동
- 시드 데이터 추가 (5명 사용자, 5개 게시글, 4개 행사)
