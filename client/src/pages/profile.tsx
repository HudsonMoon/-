import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { 
  User, 
  FileText, 
  Calendar, 
  Award,
  MessageSquare,
  Settings,
  Bell,
  LogIn
} from "lucide-react";

export default function ProfilePage() {
  const { user, isLoading, isAuthenticated } = useAuth();

  const levelInfo = {
    1: { name: "새싹", minPoints: 0, maxPoints: 50 },
    2: { name: "참여자", minPoints: 50, maxPoints: 200 },
    3: { name: "기여자", minPoints: 200, maxPoints: 500 },
    4: { name: "전문가", minPoints: 500, maxPoints: 1000 },
    5: { name: "리더", minPoints: 1000, maxPoints: Infinity },
  };

  const getLevel = (points: number) => {
    if (points >= 1000) return 5;
    if (points >= 500) return 4;
    if (points >= 200) return 3;
    if (points >= 50) return 2;
    return 1;
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-20 md:pb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <Skeleton className="w-24 h-24 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-6 w-24" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="space-y-6 pb-20 md:pb-8">
        <Card>
          <CardContent className="p-12 text-center">
            <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">로그인이 필요합니다</h2>
            <p className="text-muted-foreground mb-6">
              마이페이지를 이용하려면 로그인해주세요
            </p>
            <Button asChild data-testid="button-login-profile">
              <a href="/api/login" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                로그인하기
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const points = user.points || 0;
  const level = getLevel(points);
  const currentLevel = levelInfo[level as keyof typeof levelInfo];
  const nextLevel = levelInfo[(level + 1) as keyof typeof levelInfo];
  const progressToNext = nextLevel 
    ? ((points - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100
    : 100;

  const fullName = user.lastName && user.firstName 
    ? `${user.lastName}${user.firstName}` 
    : user.firstName || user.lastName || "사용자";

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <Avatar className="w-24 h-24 bg-primary">
              {user.profileImageUrl && (
                <AvatarImage src={user.profileImageUrl} alt={fullName} />
              )}
              <AvatarFallback className="text-3xl text-primary-foreground font-bold">
                {fullName.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                <h1 className="text-2xl font-bold">{fullName}</h1>
                <Badge>{currentLevel.name}</Badge>
                {user.isAdmin && <Badge variant="destructive">관리자</Badge>}
              </div>
              {user.organization && (
                <p className="text-muted-foreground mb-2">{user.organization}</p>
              )}
              {user.expertise && (
                <Badge variant="outline">{user.expertise}</Badge>
              )}
              {user.bio && (
                <p className="text-sm text-muted-foreground mt-3">{user.bio}</p>
              )}
              {user.email && (
                <p className="text-sm text-muted-foreground mt-2">{user.email}</p>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" data-testid="button-settings">
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" data-testid="button-notifications">
                <Bell className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            기여도
          </CardTitle>
          <CardDescription>
            정책 제안과 토론 참여로 포인트를 획득하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl font-bold text-primary">{points}P</span>
            {nextLevel && (
              <span className="text-sm text-muted-foreground">
                다음 레벨까지 {nextLevel.minPoints - points}P
              </span>
            )}
          </div>
          <Progress value={progressToNext} className="h-2 mb-4" />
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-muted/50 rounded-lg">
              <FileText className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold">0</p>
              <p className="text-xs text-muted-foreground">작성 제안</p>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <MessageSquare className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold">0</p>
              <p className="text-xs text-muted-foreground">댓글</p>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <Calendar className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold">0</p>
              <p className="text-xs text-muted-foreground">행사 참석</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="posts">
        <TabsList className="w-full">
          <TabsTrigger value="posts" className="flex-1" data-testid="tab-my-posts">
            <FileText className="w-4 h-4 mr-2" />
            내 제안
          </TabsTrigger>
          <TabsTrigger value="events" className="flex-1" data-testid="tab-my-events">
            <Calendar className="w-4 h-4 mr-2" />
            참가 행사
          </TabsTrigger>
          <TabsTrigger value="keywords" className="flex-1" data-testid="tab-keywords">
            <Bell className="w-4 h-4 mr-2" />
            관심 키워드
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-4">
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">아직 작성한 제안이 없습니다</p>
              <Link href="/agora">
                <Button variant="outline" data-testid="button-write-first-post">
                  첫 제안 작성하기
                </Button>
              </Link>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="mt-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">참가 신청한 행사가 없습니다</p>
              <Link href="/events">
                <Button variant="outline" data-testid="button-browse-events">
                  행사 둘러보기
                </Button>
              </Link>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keywords" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">관심 키워드 설정</CardTitle>
              <CardDescription>
                관심 키워드를 설정하면 관련 정책 소식을 우선 알려드립니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {["반도체", "AI", "에너지", "새만금", "로봇", "수소", "전주", "익산"].map((keyword) => (
                  <Badge 
                    key={keyword} 
                    variant="outline" 
                    className="cursor-pointer hover-elevate"
                    data-testid={`keyword-${keyword}`}
                  >
                    {keyword}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                키워드를 클릭하여 관심 목록에 추가하세요
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
