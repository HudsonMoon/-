import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { queryClient } from "@/lib/queryClient";
import type { Announcement } from "@shared/schema";

function getVisitorId(): string {
  let visitorId = localStorage.getItem("visitorId");
  if (!visitorId) {
    visitorId = "visitor_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem("visitorId", visitorId);
  }
  return visitorId;
}

export function PopupAnnouncement() {
  const [visitorId, setVisitorId] = useState<string>("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setVisitorId(getVisitorId());
  }, []);

  const { data: popupAnnouncements } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements/popup", visitorId],
    queryFn: async () => {
      if (!visitorId) return [];
      const res = await fetch(`/api/announcements/popup?visitorId=${encodeURIComponent(visitorId)}`);
      if (!res.ok) throw new Error("Failed to fetch popup announcements");
      return res.json();
    },
    enabled: !!visitorId,
  });

  const dismissMutation = useMutation({
    mutationFn: async (announcementId: string) => {
      const res = await fetch(`/api/announcements/${announcementId}/dismiss`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId }),
      });
      if (!res.ok) throw new Error("Failed to dismiss announcement");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements/popup", visitorId] });
    },
  });

  if (!popupAnnouncements || popupAnnouncements.length === 0) {
    return null;
  }

  const currentAnnouncement = popupAnnouncements[currentIndex];
  if (!currentAnnouncement) return null;

  const handleDismiss = () => {
    dismissMutation.mutate(currentAnnouncement.id);
    if (currentIndex < popupAnnouncements.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleDismissAll = () => {
    popupAnnouncements.forEach((announcement) => {
      dismissMutation.mutate(announcement.id);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" data-testid="popup-announcement-overlay">
      <Card className="w-full max-w-lg relative animate-in fade-in zoom-in duration-200" data-testid="popup-announcement-card">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg pr-8" data-testid="popup-announcement-title">
              {currentAnnouncement.title}
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 h-8 w-8"
              onClick={handleDismiss}
              data-testid="button-dismiss-popup"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          {popupAnnouncements.length > 1 && (
            <p className="text-xs text-muted-foreground">
              {currentIndex + 1} / {popupAnnouncements.length}
            </p>
          )}
        </CardHeader>
        <CardContent className="pt-0">
          <div
            className="text-sm text-muted-foreground whitespace-pre-wrap max-h-64 overflow-y-auto"
            data-testid="popup-announcement-content"
          >
            {currentAnnouncement.content}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            {popupAnnouncements.length > 1 && (
              <Button variant="outline" size="sm" onClick={handleDismissAll} data-testid="button-dismiss-all-popups">
                모두 닫기
              </Button>
            )}
            <Button size="sm" onClick={handleDismiss} data-testid="button-close-popup">
              확인
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
