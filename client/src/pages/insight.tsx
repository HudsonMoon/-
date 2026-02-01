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
  Target,
  TrendingUp,
  Users,
  Lightbulb,
  FileText,
  Award
} from "lucide-react";

const regions = [
  {
    id: "saemangeum",
    name: "새만금",
    icon: Zap,
    color: "bg-amber-500",
    subtitle: "7GW 신재생 에너지 메가 그리드",
    description: "대한민국 탄소중립의 핵심 거점이자, 피지컬 AI 산업에 필요한 청정 전력의 안정적 공급원",
    highlights: [
      { label: "태양광", value: "3GW" },
      { label: "해상풍력", value: "4GW" },
      { label: "전력비 절감", value: "연 3,000억원" },
    ],
    details: [
      "태양광 3GW + 해상풍력 4GW (원전 7기 규모)",
      "새만금-전주-익산-완주-진안 전용 송전선로",
      "RE100 데이터센터 24시간 청정 전력 공급",
      "P2G 그린수소 생산 및 연료전지 활용",
    ]
  },
  {
    id: "jeonju",
    name: "전주",
    icon: Building2,
    color: "bg-blue-500",
    subtitle: "피지컬 AI 글로벌 시티",
    description: "도시 전체가 피지컬 AI 실증 공간인 글로벌 허브",
    highlights: [
      { label: "총 투자", value: "8,500억원" },
      { label: "로봇 양산", value: "연 3만대" },
      { label: "일자리", value: "2,000개" },
    ],
    details: [
      "리빙랩 구축: 로봇 주행 특례지구, 배송·방범·돌봄 로봇 실증",
      "R&D 캠퍼스: KIST-현대차 AI 대학원, 삼성-전북대 공동연구센터",
      "프리미엄 정주환경: 국제학교 K-12, 첨단 의료센터",
      "현대차 MobED, Spot 등 차세대 로봇 양산",
    ]
  },
  {
    id: "iksan",
    name: "익산",
    icon: Cpu,
    color: "bg-violet-500",
    subtitle: "반도체 통합 클러스터 허브",
    description: "삼성 2나노 팹과 현대차 로봇 NPU를 아우르는 반도체 통합 클러스터",
    highlights: [
      { label: "공정", value: "2나노" },
      { label: "일자리", value: "3,000개+" },
      { label: "공기 단축", value: "2년+" },
    ],
    details: [
      "삼성 익산 Solid Fab: 화강암반 기반 진동 제로, 2나노 초미세 공정",
      "현대차 로봇 NPU 팹: 로봇 전용 AI 반도체 12인치/8인치",
      "용담댐 고순도 원수: UPW 생산비 절감",
      "KTX 허브: 수서-익산 68분",
    ]
  },
  {
    id: "wanju",
    name: "완주",
    icon: Factory,
    color: "bg-green-500",
    subtitle: "피지컬 AI 통합 플랫폼 & 수소 허브",
    description: "피지컬 AI 소프트웨어 통합 및 수소 기반 자율주행 물류의 실증 거점",
    highlights: [
      { label: "수소경제", value: "연 3조원" },
      { label: "SW 일자리", value: "1,500개" },
      { label: "예타 통과", value: "2025.12" },
    ],
    details: [
      "피지컬 AI 통합 SW 센터: Sim-to-Real Gap 해소",
      "H2-AMR 실증: 수소 연료전지 기반 자율주행 물류 로봇",
      "수소 특화 국가산단: 완주 수소특화 산업단지",
      "현대차 수소 밸류체인 연계",
    ]
  },
  {
    id: "jinan",
    name: "진안",
    icon: Shield,
    color: "bg-red-500",
    subtitle: "국방 AI 데이터센터 & 방산 실증",
    description: "대한민국 국방 AI의 두뇌이자, 에너지 자립형 데이터 거점 (아이언 클라우드)",
    highlights: [
      { label: "PUE", value: "1.15 이하" },
      { label: "냉각비 절감", value: "50%" },
      { label: "전문 인력", value: "300명" },
    ],
    details: [
      "용담호 수열 냉각 + 양수발전 Island Mode 전력 자립",
      "물리적 보안: 산악 분지 지형, EMP 방호",
      "방산 실증단지: 드론·무인체계·AI 표적식별",
      "현대차 고밀도 GPU 클러스터 100MW급",
    ]
  },
];

const forumRoles = [
  {
    icon: Lightbulb,
    title: "정책 수립 (Think-Tank)",
    description: "전북 피지컬 AI 발전 전략 등 전문보고서 발행, 기술 정책 연구, 데이터 기반 분석"
  },
  {
    icon: Target,
    title: "정책 실행 감시 (Watchdog)",
    description: "행정사무감사 모니터링, 정책 이행도 평가, 투명성 보고"
  },
  {
    icon: FileText,
    title: "홍보 및 커뮤니케이션 (PR)",
    description: "정책 세미나, 디지털 플랫폼 운영, 월간 전북 미래 리포트"
  },
  {
    icon: Award,
    title: "정책 로비 및 옹호 (Advocacy)",
    description: "합법적 로비, 조례 제정 추진, 중앙정부 협력"
  },
];

const roadmap = [
  { year: "2026", goal: "기반 조성", investment: "1,500억원", description: "포럼 설립, 조례 제정, 삼성·현대차 MOU 체결" },
  { year: "2027", goal: "인프라 착수", investment: "2,800억원", description: "익산 반도체 클러스터 부지, 진안 데이터센터 설계" },
  { year: "2028", goal: "본격 가동", investment: "4,200억원", description: "삼성 익산 팹 착공, 현대차 로봇 라인, 전주 리빙랩" },
  { year: "2029", goal: "생태계 완성", investment: "3,500억원", description: "글로벌 인증센터, 스타트업 100개 유치" },
];

export default function InsightPage() {
  const [selectedRegion, setSelectedRegion] = useState(regions[0].id);

  return (
    <div className="space-y-8 pb-20 md:pb-8">
      <div>
        <h1 className="text-2xl font-bold">인사이트</h1>
        <p className="text-muted-foreground">전북 미래 발전 전략과 지역별 핵심 계획</p>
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
            <TabsContent key={region.id} value={region.id}>
              <Card>
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-lg ${region.color} flex items-center justify-center`}>
                      <region.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2 mb-1">
                        {region.name}
                        <Badge variant="outline">{region.subtitle}</Badge>
                      </CardTitle>
                      <CardDescription className="text-base">
                        {region.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {region.highlights.map((highlight, idx) => (
                      <div key={idx} className="text-center p-3 bg-muted/50 rounded-lg">
                        <p className="text-2xl font-bold text-primary">{highlight.value}</p>
                        <p className="text-xs text-muted-foreground">{highlight.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {region.details.map((detail, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-sm">{detail}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          2026-2029 중기 발전 계획
        </h2>
        <div className="grid md:grid-cols-4 gap-4">
          {roadmap.map((item, idx) => (
            <Card key={item.year} className={idx === 0 ? "border-primary" : ""} data-testid={`roadmap-${item.year}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-3xl font-bold text-primary">{item.year}</CardTitle>
                  {idx === 0 && <Badge>현재</Badge>}
                </div>
                <CardDescription className="font-semibold text-foreground">
                  {item.goal}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold text-primary mb-2">{item.investment}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          포럼의 4대 핵심 역할
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {forumRoles.map((role, idx) => (
            <Card key={idx} data-testid={`role-card-${idx}`}>
              <CardContent className="p-4 flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <role.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{role.title}</h3>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-bold mb-2">핵심 성과 지표 (KPI) 2029년 목표</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="p-4 bg-background rounded-lg">
                <p className="text-2xl font-bold text-primary">1조 2,000억</p>
                <p className="text-sm text-muted-foreground">총 투자액</p>
              </div>
              <div className="p-4 bg-background rounded-lg">
                <p className="text-2xl font-bold text-primary">5,000+</p>
                <p className="text-sm text-muted-foreground">고급 일자리</p>
              </div>
              <div className="p-4 bg-background rounded-lg">
                <p className="text-2xl font-bold text-primary">200+</p>
                <p className="text-sm text-muted-foreground">AI·로봇 기업</p>
              </div>
              <div className="p-4 bg-background rounded-lg">
                <p className="text-2xl font-bold text-primary">1,000명</p>
                <p className="text-sm text-muted-foreground">연간 인력 양성</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
