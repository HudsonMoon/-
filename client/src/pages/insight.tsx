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
    subtitle: "삼성·현대 RE100 통합 에너지 클러스터",
    description: "삼성전자 2나노 반도체 Fab과 현대차 1GW 하이퍼스케일 데이터센터가 7GW 재생에너지와 결합된 대한민국 유일의 그린 테크 메가 허브",
    keyMetrics: [
      { icon: Sun, label: "재생에너지", value: "7GW", description: "태양광 3GW + 해상풍력 4GW" },
      { icon: Cpu, label: "삼성전자", value: "2나노 Fab", description: "2031년 양산 목표" },
      { icon: Database, label: "현대차 DC", value: "1GW", description: "14조원 투자 규모" },
    ],
    strategicValue: [
      {
        title: "🔵 삼성전자: 전북 하이브리드 클러스터",
        items: [
          "[투자] 완주 Solid Fab + 새만금 Green Energy 이원화 전략",
          "[목표] 2나노(SF2) 공정 2031년 양산 시작",
          "[RE100] 새만금 3GW 재생에너지 직결 → 탄소배출 0g/kWh 달성",
          "[경쟁력] TSMC 대비 공기 2년 단축, 지반 진동 리스크 제로",
          "[효과] 법인세 5년 면제 → 약 5~8조원 세제 혜택",
          "[고객] Apple, NVIDIA 등 Tier-1 고객사 RE100 요구 100% 충족",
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
        title: "⚡ 7GW RE100 전력 인프라",
        items: [
          "태양광 3GW + 해상풍력 4GW (원전 7기 규모)",
          "발전단지-삼성팹-현대DC 간 전용 송전선로 신설",
          "신김제·신계룡 변전소 연계 이중화 백업",
          "그린수소(P2G) 생산 → 수소 상용차·로봇 연료 자급",
          "EU CBAM 탄소국경세 완벽 회피",
        ]
      },
      {
        title: "💼 투자 기대효과 (삼성+현대 통합)",
        items: [
          "[일자리] 반도체·데이터센터 엔지니어 5,000개+ 창출",
          "[협력사] 소재·부품·장비 100개사+ 클러스터 조성",
          "[인재] 전북대 반도체융합전공 연 150명 배출 연계",
          "[파급] 지역경제 연 3조원+ 파급효과",
          "[전략] 글로벌 반도체·SDV 공급망 핵심 거점 도약",
        ]
      },
    ],
    investmentHighlights: {
      totalInvestment: "32.4조원+",
      expectedJobs: "8,000개+",
      timeline: "2026-2032",
    }
  },
  {
    id: "jeonju",
    name: "전주",
    icon: Building2,
    color: "bg-blue-500",
    subtitle: "Global Physical AI City",
    description: "도시 전체가 살아있는 AI 실증 공간, 휴머노이드 로봇과 자율주행이 일상인 스마트 시티",
    keyMetrics: [
      { icon: Bot, label: "로봇 실증", value: "12km²", description: "에코시티+한옥마을+전북대 연계" },
      { icon: Cpu, label: "5G MEC", value: "1ms", description: "초저지연 로봇 통신망" },
      { icon: Target, label: "디지털 트윈", value: "±5cm", description: "도시 전체 3D 맵핑" },
    ],
    strategicValue: [
      {
        title: "Living Lab 테스트베드",
        items: [
          "규제 샌드박스: 자율주행 로봇 인도·차도 혼용 통행 허가",
          "한옥마을 휴머노이드 로봇 가이드 50대 운영",
          "에코시티 자율주행 물류 로봇 실증",
          "야간 순찰 로봇(Spot) 10대 배치",
        ]
      },
      {
        title: "Brain Hub - 인재 양성",
        items: [
          "전북대-KIST 공동 'Physical AI 특화 대학원' 연 80명",
          "보스턴다이내믹스 아틀라스 시뮬레이터 활용 교육",
          "삼성-전북대 반도체 공동연구센터",
          "로봇/반도체 전공 인력 1,000명 Pool 구축",
        ]
      },
      {
        title: "프리미엄 정주환경",
        items: [
          "국제학교 K-12 (Dulwich/NLCS급)",
          "첨단 스마트 의료센터",
          "현대차 R&D 연구원 300명 주거단지",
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
    subtitle: "로봇 반도체 통합 클러스터",
    description: "현대차 로봇 NPU와 삼성 후공정 팹이 만나는 로봇 '두뇌' 생산 기지",
    keyMetrics: [
      { icon: Atom, label: "공정 목표", value: "2nm", description: "초미세 공정 테스트 라인" },
      { icon: Droplets, label: "UPW 비용", value: "-40%", description: "용담댐 고순도 원수 활용" },
      { icon: Truck, label: "KTX 허브", value: "68분", description: "수서-익산 직통" },
    ],
    strategicValue: [
      {
        title: "로봇 전용 AI 칩 팹 (2029년 목표)",
        items: [
          "현대차 주도 민·관·지자체 3자 공동투자 모델",
          "로봇 전용 NPU(Neural Processing Unit) 생산",
          "전력반도체(SiC) 라인 구축",
          "DEEPX, 텐스토렌트 등 팹리스 협력",
        ]
      },
      {
        title: "삼성 후공정 클러스터",
        items: [
          "패키징·테스트 전용 Fab (투자 5조원 규모)",
          "화강암반 기반 진동 제로 환경",
          "RE100 칩 생산으로 CBAM 무역장벽 회피",
          "연간 물류비·관세·재고 비용 1,433억원 절감",
        ]
      },
      {
        title: "인력 공급 인프라",
        items: [
          "전북대 반도체융합전공 연 150명 배출",
          "학부 100명 + 석·박사 50명 체제",
          "삼성 DS부문 맞춤형 인재 양성 MOU",
        ]
      },
    ],
    investmentHighlights: {
      totalInvestment: "5.8조원",
      expectedJobs: "3,500개+",
      timeline: "2027-2029",
    }
  },
  {
    id: "wanju",
    name: "완주",
    icon: Factory,
    color: "bg-green-500",
    subtitle: "피지컬 AI 플랫폼 & 수소 허브",
    description: "수소 특화 국가산단을 중심으로 로봇 SW 통합과 수소 모빌리티 실증이 결합된 미래 산업 거점",
    keyMetrics: [
      { icon: Factory, label: "수소산단", value: "63.6만㎡", description: "축구장 89배 규모" },
      { icon: Car, label: "로봇/PBV", value: "연 3만대", description: "마더팩토리 양산 목표" },
      { icon: Zap, label: "수소경제", value: "연 3조원", description: "밸류체인 파급효과" },
    ],
    strategicValue: [
      {
        title: "수소 특화 국가산업단지",
        items: [
          "2025년 12월 KDI 예타 통과 완료",
          "총 투자 2,139억원 규모",
          "현대차 보스턴다이내믹스 로봇 공장 최적 후보지",
          "수소전기트럭-로봇 수소 충전 인프라 공유",
        ]
      },
      {
        title: "글로벌 마더 팩토리",
        items: [
          "기존 현대차 상용차 공장 → 수소 PBV 전환",
          "차세대 로봇(MobED, Spot 등) 양산 기지",
          "연 3만대 로봇 조립 공장 (투자 3,000억원)",
          "협력업체 100개사 클러스터 조성 (2,000명 고용)",
        ]
      },
      {
        title: "피지컬 AI SW 센터",
        items: [
          "Sim-to-Real Gap 해소 통합 소프트웨어 개발",
          "H2-AMR: 수소 연료전지 자율주행 물류 로봇 실증",
          "현대차 수소 밸류체인 전주기 연계",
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
    subtitle: "국방 AI 데이터센터 & 방산 실증단지",
    description: "용담호 수열 냉각과 산악 분지 보안을 활용한 국방 AI '아이언 클라우드' 및 Land-to-Sea 무인체계 테스트베드",
    keyMetrics: [
      { icon: Server, label: "AI센터", value: "100MW", description: "고밀도 GPU 클러스터" },
      { icon: Droplets, label: "PUE", value: "1.2 이하", description: "세계 최상위 에너지 효율" },
      { icon: Mountain, label: "실증단지", value: "50만평", description: "Land-to-Sea 통합" },
    ],
    strategicValue: [
      {
        title: "AI 학습 센터 (진안 아이언 클라우드)",
        items: [
          "용담호 심층수 수열 에너지 냉각 → 냉각비 50% 절감",
          "고발열 GPU(NVIDIA Blackwell 등) 집중 운용",
          "양수발전 연계 Island Mode 전력 자립",
          "물리적 보안: 산악 분지 지형, EMP 방호",
        ]
      },
      {
        title: "방산 실증단지 (50만평)",
        items: [
          "산악, 하천, 수중 등 극한 환경 제공",
          "다영역 작전(MDO) 'Action Data' 확보",
          "드론·무인체계·AI 표적식별 테스트",
          "로봇/무인차량 Land-to-Sea 통합 실증",
        ]
      },
      {
        title: "데이터 선순환 구조",
        items: [
          "새만금(수집) → 진안(학습) → 새만금(배포)",
          "현대차 SDV/로봇 AI 모델 고속 학습",
          "방산 수출을 위한 실전 데이터 확보",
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
