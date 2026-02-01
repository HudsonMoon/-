import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  User, 
  FileText, 
  Calendar, 
  Award,
  MessageSquare,
  ThumbsUp,
  Settings,
  Bell,
  LogOut
} from "lucide-react";

export default function ProfilePage() {
  const mockUser = {
    name: "게스트 사용자",
    organization: "전북 미래혁신 포럼",
    expertise: "정책 참여",
    bio: "전북의 미래를 함께 만들어가는 시민입니다.",
    points: 150,
    level: 2,
    postsCount: 3,
    commentsCount: 12,
    eventsAttended: 2,
  };

  const levelInfo = {
    1: { name: "새싹", minPoints: 0, maxPoints: 50 },
    2: { name: "참여자", minPoints: 50, maxPoints: 200 },
    3: { name: "기여자", minPoints: 200, maxPoints: 500 },
    4: { name: "전문가", minPoints: 500, maxPoints: 1000 },
    5: { name: "리더", minPoints: 1000, maxPoints: Infinity },
  };

  const currentLevel = levelInfo[mockUser.level as keyof typeof levelInfo];
  const nextLevel = levelInfo[(mockUser.level + 1) as keyof typeof levelInfo];
  const progressToNext = nextLevel 
    ? ((mockUser.points - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100
    : 100;

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <Avatar className="w-24 h-24 bg-primary">
              <AvatarFallback className="text-3xl text-primary-foreground font-bold">
                {mockUser.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                <h1 className="text-2xl font-bold">{mockUser.name}</h1>
                <Badge>{currentLevel.name}</Badge>
              </div>
              <p className="text-muted-foreground mb-2">{mockUser.organization}</p>
              <Badge variant="outline">{mockUser.expertise}</Badge>
              {mockUser.bio && (
                <p className="text-sm text-muted-foreground mt-3">{mockUser.bio}</p>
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
            <span className="text-2xl font-bold text-primary">{mockUser.points}P</span>
            {nextLevel && (
              <span className="text-sm text-muted-foreground">
                다음 레벨까지 {nextLevel.minPoints - mockUser.points}P
              </span>
            )}
          </div>
          <Progress value={progressToNext} className="h-2 mb-4" />
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-muted/50 rounded-lg">
              <FileText className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold">{mockUser.postsCount}</p>
              <p className="text-xs text-muted-foreground">작성 제안</p>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <MessageSquare className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold">{mockUser.commentsCount}</p>
              <p className="text-xs text-muted-foreground">댓글</p>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <Calendar className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold">{mockUser.eventsAttended}</p>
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
              <Button variant="outline" data-testid="button-write-first-post">
                첫 제안 작성하기
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="mt-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">참가 신청한 행사가 없습니다</p>
              <Button variant="outline" data-testid="button-browse-events">
                행사 둘러보기
              </Button>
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
