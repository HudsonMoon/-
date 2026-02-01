import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  Users,
  Award,
  Building2
} from "lucide-react";
import type { User } from "@shared/schema";

function getFullName(user: User): string {
  if (user.lastName && user.firstName) {
    return `${user.lastName}${user.firstName}`;
  }
  return user.firstName || user.lastName || user.email || "사용자";
}

function getInitials(user: User): string {
  const name = getFullName(user);
  return name.slice(0, 2).toUpperCase();
}

export default function MembersPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: members, isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const filteredMembers = members?.filter(member => {
    const query = searchQuery.toLowerCase();
    const fullName = getFullName(member).toLowerCase();
    return (
      fullName.includes(query) ||
      member.organization?.toLowerCase().includes(query) ||
      member.expertise?.toLowerCase().includes(query)
    );
  });

  const getAvatarColor = (user: User) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-amber-500",
      "bg-pink-500",
      "bg-cyan-500",
      "bg-indigo-500",
      "bg-rose-500",
    ];
    const name = getFullName(user);
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div>
        <h1 className="text-2xl font-bold">멤버</h1>
        <p className="text-muted-foreground">전북 미래혁신 포럼 전문가 네트워크</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="이름, 소속, 전문분야로 검색..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-members"
        />
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Skeleton className="w-14 h-14 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-24 mb-2" />
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredMembers && filteredMembers.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => {
            const fullName = getFullName(member);
            return (
              <Card key={member.id} className="hover-elevate" data-testid={`member-card-${member.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Avatar className={`w-14 h-14 ${!member.profileImageUrl ? getAvatarColor(member) : ''}`}>
                      {member.profileImageUrl && (
                        <AvatarImage src={member.profileImageUrl} alt={fullName} />
                      )}
                      <AvatarFallback className="text-white font-semibold">
                        {getInitials(member)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{fullName}</h3>
                        {member.points && member.points > 100 && (
                          <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        )}
                      </div>
                      {member.organization && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                          <Building2 className="w-3 h-3" />
                          {member.organization}
                        </p>
                      )}
                      {member.expertise && (
                        <Badge variant="secondary" className="text-xs">
                          {member.expertise}
                        </Badge>
                      )}
                      {member.bio && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                          {member.bio}
                        </p>
                      )}
                    </div>
                  </div>
                  {member.points !== undefined && member.points !== null && member.points > 0 && (
                    <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs text-muted-foreground">
                      <span>기여 포인트</span>
                      <span className="font-semibold text-primary">{member.points}P</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ? "검색 결과가 없습니다" : "아직 멤버가 없습니다"}
            </h3>
            <p className="text-muted-foreground">
              {searchQuery 
                ? "다른 검색어를 시도해보세요"
                : "첫 번째 멤버가 되어보세요!"
              }
            </p>
          </CardContent>
        </Card>
      )}

      {members && members.length > 0 && (
        <div className="text-center text-sm text-muted-foreground">
          총 {filteredMembers?.length || 0}명의 멤버
        </div>
      )}
    </div>
  );
}
