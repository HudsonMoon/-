import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Zap, 
  Cpu, 
  Building2,
  Factory,
  Shield,
  Sun,
  Wind,
  Database,
  Truck,
  Plane,
  Mountain,
  Droplets,
  Server,
  Bot,
  Car,
  Atom,
  Target,
  CheckCircle2,
  ArrowRight
} from "lucide-react";

const regions = [
  {
    id: "saemangeum",
    name: "새만금",
    icon: Zap,
    color: "bg-amber-500",
    subtitle: "RE100 에너지 허브 + 레거시 반도체 + 하이퍼스케일 DC",
    description: "7GW 재생에너지를 기반으로 삼성전자 레거시 공정 Fab과 현대차 1GW 하이퍼스케일 데이터센터가 결합된 그린 테크 메가 허브 (첨단 2나노 Fab은 익산에 별도 구축)",
    keyMetrics: [
      { icon: Sun, label: "재생에너지", value: "7GW", description: "태양광 3GW + 해상풍력 4GW" },
      { icon: Cpu, label: "🔵 삼성 레거시", value: "패키징·테스트", description: "RE100 후공정 클러스터" },
      { icon: Database, label: "🟠 현대 DC", value: "1GW", description: "14조원 투자 규모" },
    ],
    strategicValue: [
      {
        title: "🔵 삼성전자: 레거시 공정 & 패키징 클러스터",
        items: [
          "[위치] 새만금 = 레거시 공정(성숙 노드) + 패키징·테스트 전용 Fab",
          "[구분] ※ 2나노 첨단 공정은 익산(Solid Fab)에 별도 구축",
          "[RE100] 새만금 3GW 재생에너지 직결 → 탄소배출 0g/kWh 달성",
          "[효과] 미국 CHIPS법 친환경 요건 100% 충족",
          "[절감] 연간 물류비·관세·재고 비용 1,433억원 절감",
          "[전략] 평택-익산-새만금 트리플 팹 체제로 글로벌 공급망 안정화",
        ]
      },
      {
        title: "🟠 현대차그룹: 하이퍼스케일 데이터센터",
        items: [
          "[투자] 새만금 1GW DC 14.0조원 (네이버 '각 세종'의 3배 규모)",
          "[용량] 전 세계 1억 대 차량 동시 접속 및 OTA 업데이트 처리",
          "[역할] SDV(소프트웨어 정의 차량) 글로벌 배포 전진기지",
          "[RE100] 온사이트 PPA로 산업용 전기요금 대비 30% 이상 절감",
          "[ROI] 예상 투자수익률 14.2%, 회수기간 7.2년",
          "[확장] 무한 확장 가능한 RE100 직결 전력 공급 체계",
        ]
      },
      {
        title: "⚡ 7GW RE100 전력 인프라 (공용)",
        items: [
          "태양광 3GW + 해상풍력 4GW (원전 7기 규모)",
          "발전단지-삼성팹-현대DC 간 전용 송전선로 신설",
          "신김제·신계룡 변전소 연계 이중화 백업",
          "그린수소(P2G) 생산 → 수소 상용차·로봇 연료 자급",
          "EU CBAM 탄소국경세 완벽 회피",
        ]
      },
      {
        title: "💼 투자 기대효과 (새만금 단지)",
        items: [
          "[🔵 삼성] 패키징·테스트 클러스터 5조원+ 투자",
          "[🟠 현대] 하이퍼스케일 DC 14조원 투자",
          "[일자리] 반도체·데이터센터 엔지니어 5,000개+ 창출",
          "[협력사] 소재·부품·장비 100개사+ 클러스터 조성",
          "[전략] 글로벌 반도체·SDV 공급망 핵심 거점 도약",
        ]
      },
    ],
    investmentHighlights: {
      totalInvestment: "19조원+",
      expectedJobs: "5,000개+",
      timeline: "2026-2032",
    }
  },
  {
    id: "jeonju",
    name: "전주",
    icon: Building2,
    color: "bg-blue-500",
    subtitle: "Global Physical AI City (🔵 삼성 연구센터 + 🟠 현대 Living Lab)",
    description: "도시 전체가 살아있는 AI 실증 공간, 삼성-전북대 반도체 연구와 현대차 휴머노이드 로봇 실증이 결합된 스마트 시티",
    keyMetrics: [
      { icon: Bot, label: "🟠 현대 로봇", value: "50대+", description: "휴머노이드·Spot 실증" },
      { icon: Cpu, label: "🔵 삼성 연구", value: "공동연구", description: "전북대 반도체센터" },
      { icon: Target, label: "디지털 트윈", value: "±5cm", description: "도시 전체 3D 맵핑" },
    ],
    strategicValue: [
      {
        title: "🟠 현대차그룹: Living Lab 테스트베드",
        items: [
          "[규제] 메가 샌드박스: 자율주행 로봇 인도·차도 혼용 통행 허가",
          "[관광] 한옥마을 휴머노이드 로봇 가이드 50대 운영",
          "[물류] 에코시티 자율주행 물류 로봇(H2-AMR) 실증",
          "[보안] 야간 순찰 로봇(Spot) 10대 배치",
          "[데이터] 로봇 실증 Action Data 수집 → 진안 AI센터 학습",
        ]
      },
      {
        title: "🔵 삼성전자 + 인재 양성 허브",
        items: [
          "[연구] 삼성-전북대 반도체 공동연구센터 설립",
          "[교육] 전북대-KIST 공동 'Physical AI 특화 대학원' 연 80명",
          "[실습] 보스턴다이내믹스 아틀라스 시뮬레이터 활용 교육",
          "[인력] 로봇/반도체 전공 인력 1,000명 Pool 구축",
          "[연계] 삼성 DS부문 맞춤형 인재 파이프라인",
        ]
      },
      {
        title: "💼 프리미엄 정주환경 (공용)",
        items: [
          "국제학교 K-12 (Dulwich/NLCS급)",
          "첨단 스마트 의료센터",
          "삼성·현대 R&D 연구원 500명+ 주거단지",
          "12km² Living Lab 구역 (에코시티+한옥마을+전북대)",
        ]
      },
    ],
    investmentHighlights: {
      totalInvestment: "8,500억원",
      expectedJobs: "2,500개+",
      timeline: "2026-2029",
    }
  },
  {
    id: "iksan",
    name: "익산",
    icon: Cpu,
    color: "bg-violet-500",
    subtitle: "🔵 삼성 2나노 첨단 Fab (Solid Fab) + 🟠 현대 로봇 NPU",
    description: "단단한 화강암반 위에 삼성전자 2나노(SF2) 첨단 공정 Fab과 현대차 로봇 전용 AI 칩 팹이 결합된 대한민국 반도체 심장부",
    keyMetrics: [
      { icon: Atom, label: "🔵 삼성 첨단", value: "2나노(SF2)", description: "2029년 말 양산 시작" },
      { icon: Mountain, label: "지반 안정성", value: "화강암반", description: "진동 제로, TSMC 대비 우위" },
      { icon: Bot, label: "🟠 현대 NPU", value: "로봇 AI칩", description: "2029년 양산 목표" },
    ],
    strategicValue: [
      {
        title: "🔵 삼성전자: 2나노 첨단 공정 Fab (Solid Fab)",
        items: [
          "[핵심] 익산 = 삼성전자 2나노(SF2) 첨단 공정 메인 Fab",
          "[지반] 화강암반 기반 → 진동 리스크 제로 (TSMC 경쟁 우위)",
          "[목표] 2029년 말 2나노 양산 시작 (TSMC 대비 공기 2년 단축)",
          "[수율] 지반 안정성으로 초기 수율 90%+ 목표 달성 용이",
          "[세제] 법인세 5년 면제 → 약 5~8조원 세제 혜택",
          "[고객] Apple, NVIDIA 등 Tier-1 고객사 RE100 요구 충족",
        ]
      },
      {
        title: "🟠 현대차그룹: 로봇 전용 AI 칩 팹 (2029년 목표)",
        items: [
          "[모델] 현대차 주도 민·관·지자체 3자 공동투자",
          "[제품] 로봇 전용 NPU(Neural Processing Unit) 생산",
          "[협력] DEEPX, 텐스토렌트 등 팹리스 파트너십",
          "[절감] 연간 물류비·관세·재고 비용 1,433억원 절감",
          "[자립] 로봇 '뇌' 공급망 내재화 → 외부 리스크 차단",
        ]
      },
      {
        title: "⚡ 공용 인프라 & 인력 양성",
        items: [
          "용담댐 고순도 원수 활용 → UPW 비용 40% 절감",
          "새만금 RE100 전력 직결 공급 체계",
          "전북대 반도체융합전공 연 150명 배출 (학부 100 + 석박사 50)",
          "삼성 DS부문 맞춤형 인재 양성 MOU",
          "KTX 수서-익산 직통 68분 (수도권 접근성)",
        ]
      },
    ],
    investmentHighlights: {
      totalInvestment: "15조원+",
      expectedJobs: "5,000개+",
      timeline: "2026-2031",
    }
  },
  {
    id: "wanju",
    name: "완주",
    icon: Factory,
    color: "bg-green-500",
    subtitle: "🟠 현대 피지컬 AI 플랫폼 & 수소 허브",
    description: "수소 특화 국가산단을 중심으로 현대차 로봇 SW 통합과 수소 모빌리티 실증이 결합된 미래 산업 거점",
    keyMetrics: [
      { icon: Factory, label: "수소산단", value: "63.6만㎡", description: "축구장 89배 규모" },
      { icon: Car, label: "🟠 현대 로봇", value: "연 3만대", description: "마더팩토리 양산 목표" },
      { icon: Zap, label: "수소경제", value: "연 3조원", description: "밸류체인 파급효과" },
    ],
    strategicValue: [
      {
        title: "🟠 현대차그룹: 수소 특화 국가산업단지",
        items: [
          "[승인] 2025년 12월 KDI 예타 통과 완료",
          "[투자] 총 투자 2,139억원 규모",
          "[후보] 현대차 보스턴다이내믹스 로봇 공장 최적 후보지",
          "[인프라] 수소전기트럭-로봇 수소 충전 인프라 공유",
        ]
      },
      {
        title: "🟠 현대차그룹: 글로벌 마더 팩토리",
        items: [
          "[전환] 기존 현대차 상용차 공장 → 수소 PBV 전환",
          "[로봇] 차세대 로봇(MobED, Spot 등) 양산 기지",
          "[규모] 연 3만대 로봇 조립 공장 (투자 3,000억원)",
          "[고용] 협력업체 100개사 클러스터 조성 (2,000명 고용)",
        ]
      },
      {
        title: "🟠 현대차그룹: 피지컬 AI SW 센터",
        items: [
          "[SW] Sim-to-Real Gap 해소 통합 소프트웨어 개발",
          "[실증] H2-AMR: 수소 연료전지 자율주행 물류 로봇 실증",
          "[연계] 현대차 수소 밸류체인 전주기 연계",
        ]
      },
    ],
    investmentHighlights: {
      totalInvestment: "5,500억원",
      expectedJobs: "3,500개+",
      timeline: "2026-2029",
    }
  },
  {
    id: "jinan",
    name: "진안",
    icon: Shield,
    color: "bg-red-500",
    subtitle: "🟠 현대 AI 학습센터 (100MW) + 국방 실증단지",
    description: "용담호 수열 냉각과 산악 분지 보안을 활용한 현대차 AI 학습센터 '아이언 클라우드'(1.4조원) 및 Land-to-Sea 무인체계 테스트베드",
    keyMetrics: [
      { icon: Server, label: "🟠 현대 AI", value: "100MW", description: "1.4조원 투자 규모" },
      { icon: Droplets, label: "PUE", value: "1.2 이하", description: "수열 냉각 세계 최상위" },
      { icon: Mountain, label: "실증단지", value: "50만평", description: "Land-to-Sea 통합" },
    ],
    strategicValue: [
      {
        title: "🟠 현대차그룹: AI 학습센터 (100MW, 1.4조원)",
        items: [
          "[투자] 진안 AI 학습센터 100MW (1.4조원) - 현대차 데이터센터 전략의 핵심",
          "[냉각] 용담호 심층수 수열 에너지 냉각 → PUE 1.2 (세계 최상위)",
          "[GPU] 고발열 GPU(NVIDIA Blackwell 등) 집중 운용",
          "[전력] 양수발전 연계 Island Mode 전력 자립",
          "[보안] 산악 분지 지형 + EMP 방호 → 물리적 보안 최강",
          "[연계] 새만금(수집) → 진안(학습) → 새만금(배포) 데이터 선순환",
        ]
      },
      {
        title: "🛡️ 방산 실증단지 (50만평)",
        items: [
          "[환경] 산악, 하천, 수중 등 극한 환경 제공",
          "[데이터] 다영역 작전(MDO) 'Action Data' 확보",
          "[무인] 드론·무인체계·AI 표적식별 테스트",
          "[로봇] Land-to-Sea 로봇/무인차량 통합 실증",
          "[수출] 방산 수출을 위한 실전 데이터 확보",
        ]
      },
      {
        title: "💼 현대차 데이터센터 이원화 전략",
        items: [
          "[새만금] 1GW 하이퍼스케일 DC → 글로벌 서비스, OTA 배포",
          "[진안] 100MW AI 학습센터 → 고밀도 AI 학습, R&D",
          "[분담] 수집·배포(새만금) ↔ 학습·연구(진안) 기능 분리",
          "[총투자] 현대차 데이터센터 총 15.4조원 (14.0 + 1.4)",
        ]
      },
    ],
    investmentHighlights: {
      totalInvestment: "1.7조원",
      expectedJobs: "800개+",
      timeline: "2026-2031",
    }
  },
];

export default function InsightPage() {
  const [selectedRegion, setSelectedRegion] = useState(regions[0].id);

  const currentRegion = regions.find(r => r.id === selectedRegion) || regions[0];

  return (
    <div className="space-y-8 pb-20 md:pb-8">
      <div>
        <h1 className="text-2xl font-bold">인사이트</h1>
        <p className="text-muted-foreground">전북 5대 거점별 미래 발전 전략 상세 분석</p>
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          지역별 핵심 발전 전략
        </h2>
        <Tabs value={selectedRegion} onValueChange={setSelectedRegion}>
          <TabsList className="w-full justify-start overflow-x-auto flex-nowrap mb-4">
            {regions.map((region) => (
              <TabsTrigger 
                key={region.id} 
                value={region.id}
                className="flex items-center gap-1.5 whitespace-nowrap"
                data-testid={`tab-region-${region.id}`}
              >
                <region.icon className="w-4 h-4" />
                {region.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {regions.map((region) => (
            <TabsContent key={region.id} value={region.id} className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className={`w-16 h-16 rounded-xl ${region.color} flex items-center justify-center shadow-lg`}>
                      <region.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2 mb-1 text-xl">
                        {region.name}
                        <Badge variant="secondary" className="ml-2">{region.subtitle}</Badge>
                      </CardTitle>
                      <CardDescription className="text-base mt-2">
                        {region.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {region.keyMetrics.map((metric, idx) => (
                      <div key={idx} className="text-center p-4 bg-muted/50 rounded-xl border">
                        <metric.icon className="w-6 h-6 mx-auto mb-2 text-primary" />
                        <p className="text-2xl font-bold text-primary">{metric.value}</p>
                        <p className="text-sm font-medium">{metric.label}</p>
                        <p className="text-xs text-muted-foreground mt-1">{metric.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-3 p-4 bg-primary/5 rounded-xl mb-6">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground mb-1">총 투자 규모</p>
                      <p className="text-lg font-bold text-primary">{region.investmentHighlights.totalInvestment}</p>
                    </div>
                    <div className="text-center border-x">
                      <p className="text-xs text-muted-foreground mb-1">예상 일자리</p>
                      <p className="text-lg font-bold text-primary">{region.investmentHighlights.expectedJobs}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground mb-1">추진 기간</p>
                      <p className="text-lg font-bold text-primary">{region.investmentHighlights.timeline}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-4">
                {region.strategicValue.map((strategy, idx) => (
                  <Card key={idx} className="h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg ${region.color} flex items-center justify-center`}>
                          <span className="text-white font-bold text-sm">{idx + 1}</span>
                        </div>
                        {strategy.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {strategy.items.map((item, itemIdx) => (
                          <div key={itemIdx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                            <p className="text-sm">{item}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section>
        <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
                <ArrowRight className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold">5대 거점 연계 시너지</h3>
                <p className="text-sm text-muted-foreground">전북 통합 Physical AI 생태계</p>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2 text-center">
              {regions.map((region, idx) => (
                <div key={region.id} className="relative">
                  <div className={`w-12 h-12 rounded-full ${region.color} mx-auto flex items-center justify-center mb-2`}>
                    <region.icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-xs font-medium">{region.name}</p>
                  <p className="text-[10px] text-muted-foreground line-clamp-1">{region.subtitle.split(' ')[0]}</p>
                  {idx < regions.length - 1 && (
                    <div className="absolute top-5 -right-1 w-4 h-0.5 bg-primary/30 hidden md:block" />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-background rounded-lg">
              <p className="text-sm text-center">
                <span className="font-semibold text-primary">새만금</span> RE100 전력 → 
                <span className="font-semibold text-primary"> 전주</span> 로봇 실증 → 
                <span className="font-semibold text-primary"> 익산</span> 반도체 생산 → 
                <span className="font-semibold text-primary"> 완주</span> 로봇 양산 → 
                <span className="font-semibold text-primary"> 진안</span> AI 학습
              </p>
              <p className="text-xs text-muted-foreground text-center mt-2">
                End-to-End Physical AI 밸류체인 완성
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
