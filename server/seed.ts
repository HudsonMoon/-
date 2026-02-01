import { db } from "./db";
import { users, posts, events, announcements } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  try {
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      console.log("Database already seeded, skipping...");
      return;
    }

    console.log("Seeding database...");

    const seedUsers = await db.insert(users).values([
      {
        email: "moonhd@jbforum.kr",
        firstName: "형대",
        lastName: "문",
        organization: "전북미래혁신정책포럼",
        expertise: "피지컬 AI / 협업지능",
        bio: "이기종 협업지능 기술 전문가, 포럼 설립 주도",
        points: 350,
        isAdmin: true,
      },
      {
        email: "kimjs@jbnu.ac.kr",
        firstName: "정수",
        lastName: "김",
        organization: "전북대학교",
        expertise: "반도체 공정",
        bio: "반도체 클러스터 연구 및 기술 자문",
        points: 280,
        isAdmin: false,
      },
      {
        email: "leems@kepco.co.kr",
        firstName: "민수",
        lastName: "이",
        organization: "한국전력공사",
        expertise: "재생에너지",
        bio: "새만금 재생에너지 그리드 전문가",
        points: 220,
        isAdmin: false,
      },
      {
        email: "parkjy@jeonbuk.go.kr",
        firstName: "지영",
        lastName: "박",
        organization: "전북도청",
        expertise: "지역경제 정책",
        bio: "지역 경제 활성화 및 투자 유치 담당",
        points: 180,
        isAdmin: false,
      },
      {
        email: "choyh@kaist.ac.kr",
        firstName: "영희",
        lastName: "최",
        organization: "KAIST",
        expertise: "로봇공학",
        bio: "자율주행 로봇 및 HRC 시스템 연구",
        points: 150,
        isAdmin: false,
      },
    ]).returning();

    await db.insert(posts).values([
      {
        title: "익산 반도체 클러스터 지반 안정성 분석",
        content: "익산 지역은 화강암반 기반으로 진동 제로 환경을 제공합니다. 삼성 2나노 팹 유치에 최적의 조건을 갖추고 있으며, 새만금 대비 지반개량(Pre-loading) 불필요로 2년 이상 공기 단축이 가능합니다. 진동제어(Active Isolation) 설비 비용 90% 감소로 TCO 절감 효과도 기대됩니다.",
        category: "반도체/AI",
        authorId: seedUsers[1].id,
        likes: 45,
      },
      {
        title: "진안 국방 AI 데이터센터 수열 냉각 시스템 제안",
        content: "용담호의 저온 심층수를 활용한 수열 냉각 시스템으로 PUE 1.15 이하 달성이 가능합니다. 냉각비 50% 절감(연간 30~50억 원)으로 운영 효율성을 극대화할 수 있습니다. 양수발전과 연계한 Island Mode 전력 자립으로 에너지 안보도 확보됩니다.",
        category: "에너지/인프라",
        authorId: seedUsers[2].id,
        likes: 38,
      },
      {
        title: "전주 리빙랩 로봇 주행 특례지구 지정 방안",
        content: "전주 도심을 로봇 주행 특례지구로 지정하여 배송·방범·돌봄 로봇 실증을 진행할 것을 제안합니다. 현대차 MobED, Spot 등 차세대 로봇의 실제 환경 테스트가 가능하며, 글로벌 표준 서비스 시나리오 4종 정립에 기여할 수 있습니다.",
        category: "반도체/AI",
        authorId: seedUsers[4].id,
        likes: 32,
      },
      {
        title: "완주 수소특화 국가산단 활용 전략",
        content: "2025년 12월 예타 통과된 완주 수소특화 산업단지를 활용한 H2-AMR(수소 연료전지 기반 자율주행 물류 로봇) 실증을 제안합니다. 현대차 수소 밸류체인과 연계하여 친환경 고중량 AMR로 탄소 중립 물류를 실현할 수 있습니다.",
        category: "에너지/인프라",
        authorId: seedUsers[0].id,
        likes: 28,
      },
      {
        title: "새만금 RE100 달성을 위한 온사이트 PPA 구축",
        content: "새만금 7GW 재생에너지 단지와 데이터센터 간 직접 구매 계약(온사이트 PPA)을 통해 전력비 최소화 및 가격 안정화를 달성할 수 있습니다. 삼성·현대차 RE100 요구사항 충족으로 투자 유치를 가속화하고, EU CBAM 완벽 대응으로 수출 경쟁력을 확보합니다.",
        category: "에너지/인프라",
        authorId: seedUsers[2].id,
        likes: 25,
      },
    ]);

    const futureDate1 = new Date();
    futureDate1.setDate(futureDate1.getDate() + 14);
    futureDate1.setHours(14, 0, 0, 0);

    const futureDate2 = new Date();
    futureDate2.setDate(futureDate2.getDate() + 30);
    futureDate2.setHours(10, 0, 0, 0);

    const futureDate3 = new Date();
    futureDate3.setDate(futureDate3.getDate() + 45);
    futureDate3.setHours(15, 0, 0, 0);

    const pastDate1 = new Date();
    pastDate1.setDate(pastDate1.getDate() - 30);
    pastDate1.setHours(14, 0, 0, 0);

    await db.insert(events).values([
      {
        title: "전북 피지컬 AI 실증단지 조성 토론회",
        description: "전북특별자치도를 피지컬 AI 글로벌 허브로 육성하기 위한 전략 토론회입니다. 도의원, 언론인, 전문가를 초청하여 실증단지 조성 방안을 논의합니다.\n\n주요 안건:\n- 전주 리빙랩 구축 계획\n- 익산 반도체 클러스터 유치 전략\n- 새만금 에너지 그리드 연계 방안",
        date: futureDate1,
        location: "전북도청 대회의실",
        capacity: 100,
      },
      {
        title: "삼성·현대차 MOU 체결 간담회",
        description: "삼성전자 및 현대자동차그룹과의 투자 협력을 위한 MOU 체결 간담회입니다.\n\n논의 사항:\n- 익산 Solid Fab 투자 계획\n- 현대차 로봇 양산라인 구축\n- RE100 청정에너지 공급 협약",
        date: futureDate2,
        location: "새만금 컨벤션센터",
        capacity: 150,
      },
      {
        title: "전북 피지컬 AI 산업 육성 조례 공청회",
        description: "피지컬 AI 산업 육성을 위한 조례 제정 공청회입니다. 도민과 전문가의 의견을 수렴하여 실효성 있는 조례를 만들어갑니다.\n\n주요 내용:\n- 산업 지원 기반 조성\n- 인력 양성 프로그램\n- 규제 특례 지구 지정",
        date: futureDate3,
        location: "전주 한옥마을 컨퍼런스홀",
        capacity: 80,
      },
      {
        title: "창립 세미나: 전북 미래혁신 포럼",
        description: "전북미래혁신정책포럼의 창립을 기념하는 세미나입니다. 포럼의 비전과 4대 핵심 역할을 소개하고, 2026-2029 중기 발전 계획을 발표했습니다.",
        date: pastDate1,
        location: "전주 시청 대강당",
        capacity: 200,
      },
    ]);

    await db.insert(announcements).values([
      {
        title: "전북 미래혁신 포럼 플랫폼 오픈",
        content: "전북특별자치도 정책 참여 플랫폼이 정식 오픈되었습니다. 도민 여러분의 많은 참여 부탁드립니다.",
        isActive: true,
      },
      {
        title: "2월 정기 토론회 일정 안내",
        content: "2026년 2월 15일(토) 오후 2시, 전북도청 대회의실에서 전북 피지컬 AI 실증단지 조성 토론회가 개최됩니다.",
        isActive: true,
      },
    ]);

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
