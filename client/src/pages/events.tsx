import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock,
  CheckCircle2,
  CalendarDays
} from "lucide-react";
import type { Event } from "@shared/schema";

export default function EventsPage() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const { toast } = useToast();

  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const registerMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("POST", "/api/event-registrations", { eventId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      setSelectedEvent(null);
      toast({
        title: "참가 신청 완료",
        description: "행사 당일 QR 체크인을 통해 참석 확인이 가능합니다.",
      });
    },
    onError: () => {
      toast({
        title: "신청 실패",
        description: "다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const upcomingEvents = events?.filter(e => new Date(e.date) >= new Date()) || [];
  const pastEvents = events?.filter(e => new Date(e.date) < new Date()) || [];

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div>
        <h1 className="text-2xl font-bold">행사 일정</h1>
        <p className="text-muted-foreground">오프라인 포럼과 세미나에 참여하세요</p>
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" />
          다가오는 행사
        </h2>
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-40 w-full mb-4 rounded-md" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <Skeleton className="h-4 w-2/3" />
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
                <Card 
                  key={event.id} 
                  className="hover-elevate cursor-pointer overflow-hidden"
                  onClick={() => setSelectedEvent(event)}
                  data-testid={`event-card-${event.id}`}
                >
                  <div className="relative h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-sm text-primary font-medium">
                        {eventDate.toLocaleDateString("ko-KR", { year: "numeric", month: "long" })}
                      </p>
                      <p className="text-5xl font-bold text-primary">
                        {eventDate.getDate()}
                      </p>
                      <p className="text-sm text-primary">
                        {eventDate.toLocaleDateString("ko-KR", { weekday: "long" })}
                      </p>
                    </div>
                    {daysUntil > 0 && daysUntil <= 7 && (
                      <Badge variant="destructive" className="absolute top-3 right-3">
                        D-{daysUntil}
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {event.location}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {eventDate.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        정원 {event.capacity}명
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">예정된 행사가 없습니다</h3>
              <p className="text-muted-foreground">
                새로운 행사가 등록되면 알려드리겠습니다.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      {pastEvents.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
            지난 행사
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pastEvents.map((event) => {
              const eventDate = new Date(event.date);
              return (
                <Card key={event.id} className="opacity-75" data-testid={`past-event-${event.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-md bg-muted flex flex-col items-center justify-center flex-shrink-0">
                        <span className="text-xs text-muted-foreground">
                          {eventDate.toLocaleDateString("ko-KR", { month: "short" })}
                        </span>
                        <span className="text-lg font-bold text-muted-foreground">
                          {eventDate.getDate()}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{event.title}</h3>
                        <p className="text-sm text-muted-foreground">{event.location}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedEvent.title}</DialogTitle>
                <DialogDescription asChild>
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-primary" />
                      {new Date(selectedEvent.date).toLocaleDateString("ko-KR", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        weekday: "long",
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-primary" />
                      {new Date(selectedEvent.date).toLocaleTimeString("ko-KR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-primary" />
                      {selectedEvent.location}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-primary" />
                      정원 {selectedEvent.capacity}명
                    </div>
                  </div>
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {selectedEvent.description}
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedEvent(null)}>
                  닫기
                </Button>
                <Button 
                  onClick={() => registerMutation.mutate(selectedEvent.id)}
                  disabled={registerMutation.isPending}
                  data-testid="button-register-event"
                >
                  {registerMutation.isPending ? "신청 중..." : "참가 신청"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
