import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PopupAnnouncement } from "@/components/popup-announcement";
import { 
  Lightbulb, 
  Calendar, 
  Users, 
  BarChart3, 
  MessageSquare, 
  ThumbsUp, 
  ChevronRight,
  TrendingUp,
  Building2,
  Briefcase,
  Cpu
} from "lucide-react";
import type { Post, Event } from "@shared/schema";

const bannerSlides = [
  {
    title: "전북 피지컬 AI 실증단지 조성",
    subtitle: "새만금 7GW 재생에너지, 전주·익산·완주 통합 클러스터",
    gradient: "from-blue-600 to-cyan-500"
  },
  {
    title: "2026-2029 중기 발전 계획",
    subtitle: "총 투자 1조 2,000억 원, 일자리 5,000개 창출 목표",
    gradient: "from-emerald-600 to-teal-500"
  },
  {
    title: "지역별 핵심 발전 전략",
    subtitle: "새만금, 전주, 익산, 완주, 진안 5대 거점 육성",
    gradient: "from-violet-600 to-purple-500"
  }
];

const quickMenuItems = [
  { icon: Lightbulb, label: "정책 제안", description: "내 아이디어 업로드", href: "/agora", color: "bg-amber-500" },
  { icon: Calendar, label: "행사 일정", description: "오프라인 포럼 참가", href: "/events", color: "bg-blue-500" },
  { icon: Users, label: "파트너 매칭", description: "전문가 찾기", href: "/members", color: "bg-green-500" },
  { icon: BarChart3, label: "실증 데이터", description: "테스트베드 현황", href: "/insight", color: "bg-purple-500" },
];

const stats = [
  { icon: TrendingUp, label: "투자 목표", value: "1조 2,000억", suffix: "원" },
  { icon: Briefcase, label: "일자리 창출", value: "5,000", suffix: "개+" },
  { icon: Cpu, label: "AI/로봇 기업", value: "200", suffix: "개+" },
];

export default function HomePage() {
  const { data: posts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const upcomingEvents = events?.slice(0, 2) || [];
  const popularPosts = posts?.slice(0, 5) || [];

  return (
    <>
      <PopupAnnouncement />
      <div className="space-y-8 pb-20 md:pb-8">
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground p-6 md:p-10">
        <div className="relative z-10">
          <Badge variant="secondary" className="mb-4">
            전북특별자치도 정책 플랫폼
          </Badge>
          <h1 className="text-2xl md:text-4xl font-bold mb-3">
            {bannerSlides[0].title}
          </h1>
          <p className="text-sm md:text-lg opacity-90 mb-6 max-w-2xl">
            {bannerSlides[0].subtitle}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/agora">
              <Button variant="secondary" data-testid="button-create-proposal">
                <Lightbulb className="w-4 h-4 mr-2" />
                정책 제안하기
              </Button>
            </Link>
            <Link href="/insight">
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20" data-testid="button-view-strategy">
                전략 살펴보기
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl transform -translate-x-1/2 translate-y-1/2" />
      </section>

      <section className="grid grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="text-center">
            <CardContent className="pt-6 pb-4">
              <stat.icon className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
              <p className="text-xl md:text-2xl font-bold">
                {stat.value}
                <span className="text-sm font-normal text-muted-foreground ml-1">{stat.suffix}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">빠른 메뉴</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickMenuItems.map((item, index) => (
            <Link key={index} href={item.href}>
              <Card className="hover-elevate cursor-pointer h-full" data-testid={`quick-menu-${item.label}`}>
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center mb-3`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{item.label}</h3>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">다가오는 행사</h2>
          <Link href="/events" className="text-sm text-primary flex items-center gap-1" data-testid="link-view-all-events">
            전체 보기 <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {eventsLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-32 w-full mb-3 rounded-md" />
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : upcomingEvents.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {upcomingEvents.map((event) => {
              const eventDate = new Date(event.date);
              const daysUntil = Math.ceil((eventDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              return (
                <Link key={event.id} href={`/events/${event.id}`}>
                  <Card className="hover-elevate cursor-pointer" data-testid={`event-card-${event.id}`}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className="w-16 h-16 rounded-md bg-primary/10 flex flex-col items-center justify-center flex-shrink-0">
                          <span className="text-xs text-primary font-medium">
                            {eventDate.toLocaleDateString("ko-KR", { month: "short" })}
                          </span>
                          <span className="text-xl font-bold text-primary">
                            {eventDate.getDate()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-2 mb-1">
                            <h3 className="font-semibold truncate">{event.title}</h3>
                            {daysUntil > 0 && daysUntil <= 7 && (
                              <Badge variant="destructive" className="flex-shrink-0">
                                D-{daysUntil}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{event.location}</p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {event.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">예정된 행사가 없습니다</p>
            </CardContent>
          </Card>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">최신 제안</h2>
          <Link href="/agora" className="text-sm text-primary flex items-center gap-1" data-testid="link-view-all-posts">
            전체 보기 <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {postsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-1/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : popularPosts.length > 0 ? (
          <div className="space-y-3">
            {popularPosts.map((post) => (
              <Link key={post.id} href={`/agora/${post.id}`}>
                <Card className="hover-elevate cursor-pointer" data-testid={`post-card-${post.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">
                            {post.category}
                          </Badge>
                          <h3 className="font-semibold truncate">{post.title}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {post.content}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground flex-shrink-0">
                        <ThumbsUp className="w-4 h-4" />
                        <span className="text-sm">{post.likes}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">아직 제안이 없습니다</p>
              <Link href="/agora">
                <Button variant="outline" className="mt-4" data-testid="button-first-proposal">
                  첫 번째 제안 작성하기
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
    </>
  );
}
