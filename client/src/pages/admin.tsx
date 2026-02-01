import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Calendar, 
  Megaphone, 
  Plus, 
  Trash2, 
  Edit, 
  LogOut, 
  FolderOpen,
  Upload,
  FileText,
  Video,
  Image,
  Eye,
  Download
} from "lucide-react";
import type { Event, Announcement, Resource } from "@shared/schema";

export default function AdminPage() {
  const [, navigate] = useLocation();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [announcementDialogOpen, setAnnouncementDialogOpen] = useState(false);
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    capacity: 100,
  });

  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    isActive: true,
    isPopup: false,
  });

  const [resourceForm, setResourceForm] = useState({
    title: "",
    description: "",
    type: "file" as "file" | "video" | "photo",
    category: "",
    fileName: "",
    fileSize: 0,
    contentType: "",
    objectPath: "",
    isActive: true,
  });

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !user?.isAdmin)) {
      toast({
        title: "접근 권한 없음",
        description: "관리자만 접근할 수 있습니다.",
        variant: "destructive",
      });
      navigate("/admin-login");
    }
  }, [authLoading, isAuthenticated, user, navigate, toast]);

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/admin/logout");
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "로그아웃되었습니다" });
      navigate("/");
    } catch (error) {
      toast({ title: "로그아웃 실패", variant: "destructive" });
    }
  };

  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
    enabled: !!user?.isAdmin,
  });

  const { data: announcements, isLoading: announcementsLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
    queryFn: async () => {
      const res = await fetch("/api/admin/announcements", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch announcements");
      return res.json();
    },
    enabled: !!user?.isAdmin,
  });

  const { data: resources, isLoading: resourcesLoading } = useQuery<Resource[]>({
    queryKey: ["/api/admin/resources"],
    queryFn: async () => {
      const res = await fetch("/api/admin/resources", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch resources");
      return res.json();
    },
    enabled: !!user?.isAdmin,
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: typeof eventForm) => {
      return apiRequest("POST", "/api/admin/events", {
        ...data,
        date: new Date(data.date).toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      setEventDialogOpen(false);
      resetEventForm();
      toast({ title: "행사가 등록되었습니다" });
    },
    onError: () => {
      toast({ title: "행사 등록 실패", variant: "destructive" });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof eventForm }) => {
      return apiRequest("PUT", `/api/admin/events/${id}`, {
        ...data,
        date: new Date(data.date).toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      setEventDialogOpen(false);
      setEditingEvent(null);
      resetEventForm();
      toast({ title: "행사가 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "행사 수정 실패", variant: "destructive" });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "행사가 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "행사 삭제 실패", variant: "destructive" });
    },
  });

  const createAnnouncementMutation = useMutation({
    mutationFn: async (data: typeof announcementForm) => {
      return apiRequest("POST", "/api/admin/announcements", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      setAnnouncementDialogOpen(false);
      resetAnnouncementForm();
      toast({ title: "공지사항이 등록되었습니다" });
    },
    onError: () => {
      toast({ title: "공지사항 등록 실패", variant: "destructive" });
    },
  });

  const updateAnnouncementMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof announcementForm }) => {
      return apiRequest("PUT", `/api/admin/announcements/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      setAnnouncementDialogOpen(false);
      setEditingAnnouncement(null);
      resetAnnouncementForm();
      toast({ title: "공지사항이 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "공지사항 수정 실패", variant: "destructive" });
    },
  });

  const deleteAnnouncementMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      toast({ title: "공지사항이 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "공지사항 삭제 실패", variant: "destructive" });
    },
  });

  const createResourceMutation = useMutation({
    mutationFn: async (data: typeof resourceForm) => {
      return apiRequest("POST", "/api/admin/resources", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/resources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      setResourceDialogOpen(false);
      resetResourceForm();
      toast({ title: "자료가 등록되었습니다" });
    },
    onError: () => {
      toast({ title: "자료 등록 실패", variant: "destructive" });
    },
  });

  const updateResourceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof resourceForm> }) => {
      return apiRequest("PUT", `/api/admin/resources/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/resources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      setResourceDialogOpen(false);
      setEditingResource(null);
      resetResourceForm();
      toast({ title: "자료가 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "자료 수정 실패", variant: "destructive" });
    },
  });

  const deleteResourceMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/resources/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/resources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      toast({ title: "자료가 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "자료 삭제 실패", variant: "destructive" });
    },
  });

  const resetEventForm = () => {
    setEventForm({
      title: "",
      description: "",
      date: "",
      location: "",
      capacity: 100,
    });
  };

  const resetAnnouncementForm = () => {
    setAnnouncementForm({
      title: "",
      content: "",
      isActive: true,
      isPopup: false,
    });
  };

  const resetResourceForm = () => {
    setResourceForm({
      title: "",
      description: "",
      type: "file",
      category: "",
      fileName: "",
      fileSize: 0,
      contentType: "",
      objectPath: "",
      isActive: true,
    });
  };

  const openEditEvent = (event: Event) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      description: event.description,
      date: new Date(event.date).toISOString().slice(0, 16),
      location: event.location,
      capacity: event.capacity || 100,
    });
    setEventDialogOpen(true);
  };

  const openEditAnnouncement = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setAnnouncementForm({
      title: announcement.title,
      content: announcement.content,
      isActive: announcement.isActive ?? true,
      isPopup: announcement.isPopup ?? false,
    });
    setAnnouncementDialogOpen(true);
  };

  const openEditResource = (resource: Resource) => {
    setEditingResource(resource);
    setResourceForm({
      title: resource.title,
      description: resource.description || "",
      type: resource.type as "file" | "video" | "photo",
      category: resource.category || "",
      fileName: resource.fileName,
      fileSize: resource.fileSize,
      contentType: resource.contentType,
      objectPath: resource.objectPath,
      isActive: resource.isActive ?? true,
    });
    setResourceDialogOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 100 * 1024 * 1024; // 100MB for resources
    if (file.size > maxSize) {
      toast({
        title: "파일 크기 초과",
        description: "파일 크기는 100MB 이하만 가능합니다.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      const urlResponse = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type || "application/octet-stream",
        }),
      });

      if (!urlResponse.ok) {
        throw new Error("Failed to get upload URL");
      }

      const { uploadURL, objectPath } = await urlResponse.json();

      const uploadResponse = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload file");
      }

      // Determine file type
      let type: "file" | "video" | "photo" = "file";
      if (file.type.startsWith("video/")) {
        type = "video";
      } else if (file.type.startsWith("image/")) {
        type = "photo";
      }

      setResourceForm({
        ...resourceForm,
        fileName: file.name,
        fileSize: file.size,
        contentType: file.type || "application/octet-stream",
        objectPath,
        type,
      });

      toast({
        title: "파일 업로드 완료",
        description: `${file.name} 파일이 업로드되었습니다.`,
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "업로드 실패",
        description: "파일 업로드 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video": return Video;
      case "photo": return Image;
      default: return FileText;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "video": return "동영상";
      case "photo": return "사진";
      default: return "문서";
    }
  };

  if (authLoading) {
    return (
      <div className="space-y-6 pb-20 md:pb-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user?.isAdmin) {
    return null;
  }

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">관리자 페이지</h1>
          <p className="text-muted-foreground">행사, 공지사항, 자료실을 관리합니다</p>
        </div>
        <Button 
          variant="outline" 
          onClick={handleLogout}
          className="flex items-center gap-2"
          data-testid="button-admin-logout"
        >
          <LogOut className="w-4 h-4" />
          로그아웃
        </Button>
      </div>

      <Tabs defaultValue="events" className="space-y-4">
        <TabsList>
          <TabsTrigger value="events" className="flex items-center gap-2" data-testid="tab-events">
            <Calendar className="w-4 h-4" />
            행사
          </TabsTrigger>
          <TabsTrigger value="announcements" className="flex items-center gap-2" data-testid="tab-announcements">
            <Megaphone className="w-4 h-4" />
            공지사항
          </TabsTrigger>
          <TabsTrigger value="resources" className="flex items-center gap-2" data-testid="tab-resources">
            <FolderOpen className="w-4 h-4" />
            자료실
          </TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={eventDialogOpen} onOpenChange={(open) => {
              setEventDialogOpen(open);
              if (!open) {
                setEditingEvent(null);
                resetEventForm();
              }
            }}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-event">
                  <Plus className="w-4 h-4 mr-2" />
                  새 행사 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{editingEvent ? "행사 수정" : "새 행사 등록"}</DialogTitle>
                  <DialogDescription>
                    행사 정보를 입력해주세요
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (editingEvent) {
                      updateEventMutation.mutate({ id: editingEvent.id, data: eventForm });
                    } else {
                      createEventMutation.mutate(eventForm);
                    }
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="event-title">제목</Label>
                    <Input
                      id="event-title"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      placeholder="행사 제목"
                      required
                      data-testid="input-event-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="event-description">설명</Label>
                    <Textarea
                      id="event-description"
                      value={eventForm.description}
                      onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                      placeholder="행사 설명"
                      required
                      data-testid="input-event-description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="event-date">일시</Label>
                      <Input
                        id="event-date"
                        type="datetime-local"
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                        required
                        data-testid="input-event-date"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="event-capacity">정원</Label>
                      <Input
                        id="event-capacity"
                        type="number"
                        value={eventForm.capacity}
                        onChange={(e) => setEventForm({ ...eventForm, capacity: parseInt(e.target.value) })}
                        required
                        data-testid="input-event-capacity"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="event-location">장소</Label>
                    <Input
                      id="event-location"
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                      placeholder="행사 장소"
                      required
                      data-testid="input-event-location"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setEventDialogOpen(false)}>
                      취소
                    </Button>
                    <Button
                      type="submit"
                      disabled={createEventMutation.isPending || updateEventMutation.isPending}
                      data-testid="button-submit-event"
                    >
                      {editingEvent ? "수정하기" : "등록하기"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {eventsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : events && events.length > 0 ? (
            <div className="space-y-3">
              {events.map((event) => (
                <Card key={event.id} data-testid={`admin-event-${event.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{event.title}</h3>
                          <Badge variant="outline">
                            {new Date(event.date) > new Date() ? "예정" : "종료"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">{event.location}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(event.date).toLocaleString("ko-KR")} | 정원 {event.capacity}명
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => openEditEvent(event)}
                          data-testid={`button-edit-event-${event.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            if (confirm("이 행사를 삭제하시겠습니까?")) {
                              deleteEventMutation.mutate(event.id);
                            }
                          }}
                          data-testid={`button-delete-event-${event.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">등록된 행사가 없습니다</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="announcements" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={announcementDialogOpen} onOpenChange={(open) => {
              setAnnouncementDialogOpen(open);
              if (!open) {
                setEditingAnnouncement(null);
                resetAnnouncementForm();
              }
            }}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-announcement">
                  <Plus className="w-4 h-4 mr-2" />
                  새 공지사항
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{editingAnnouncement ? "공지사항 수정" : "새 공지사항"}</DialogTitle>
                  <DialogDescription>
                    공지사항 내용을 입력해주세요
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (editingAnnouncement) {
                      updateAnnouncementMutation.mutate({ id: editingAnnouncement.id, data: announcementForm });
                    } else {
                      createAnnouncementMutation.mutate(announcementForm);
                    }
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="announcement-title">제목</Label>
                    <Input
                      id="announcement-title"
                      value={announcementForm.title}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                      placeholder="공지사항 제목"
                      required
                      data-testid="input-announcement-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="announcement-content">내용</Label>
                    <Textarea
                      id="announcement-content"
                      value={announcementForm.content}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                      placeholder="공지사항 내용"
                      required
                      data-testid="input-announcement-content"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="announcement-active"
                      checked={announcementForm.isActive}
                      onCheckedChange={(checked) => setAnnouncementForm({ ...announcementForm, isActive: checked })}
                      data-testid="switch-announcement-active"
                    />
                    <Label htmlFor="announcement-active">활성화</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="announcement-popup"
                      checked={announcementForm.isPopup}
                      onCheckedChange={(checked) => setAnnouncementForm({ ...announcementForm, isPopup: checked })}
                      data-testid="switch-announcement-popup"
                    />
                    <Label htmlFor="announcement-popup">팝업 표시</Label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setAnnouncementDialogOpen(false)}>
                      취소
                    </Button>
                    <Button
                      type="submit"
                      disabled={createAnnouncementMutation.isPending || updateAnnouncementMutation.isPending}
                      data-testid="button-submit-announcement"
                    >
                      {editingAnnouncement ? "수정하기" : "등록하기"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {announcementsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : announcements && announcements.length > 0 ? (
            <div className="space-y-3">
              {announcements.map((announcement) => (
                <Card key={announcement.id} data-testid={`admin-announcement-${announcement.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-semibold">{announcement.title}</h3>
                          <Badge variant={announcement.isActive ? "default" : "secondary"}>
                            {announcement.isActive ? "활성" : "비활성"}
                          </Badge>
                          {announcement.isPopup && (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">
                              팝업
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{announcement.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {announcement.createdAt && new Date(announcement.createdAt).toLocaleString("ko-KR")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => openEditAnnouncement(announcement)}
                          data-testid={`button-edit-announcement-${announcement.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            if (confirm("이 공지사항을 삭제하시겠습니까?")) {
                              deleteAnnouncementMutation.mutate(announcement.id);
                            }
                          }}
                          data-testid={`button-delete-announcement-${announcement.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Megaphone className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">등록된 공지사항이 없습니다</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="resources" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={resourceDialogOpen} onOpenChange={(open) => {
              setResourceDialogOpen(open);
              if (!open) {
                setEditingResource(null);
                resetResourceForm();
              }
            }}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-resource">
                  <Plus className="w-4 h-4 mr-2" />
                  새 자료 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{editingResource ? "자료 수정" : "새 자료 등록"}</DialogTitle>
                  <DialogDescription>
                    자료 정보를 입력해주세요 (최대 100MB)
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!resourceForm.objectPath && !editingResource) {
                      toast({
                        title: "파일을 업로드해주세요",
                        variant: "destructive",
                      });
                      return;
                    }
                    if (editingResource) {
                      updateResourceMutation.mutate({ 
                        id: editingResource.id, 
                        data: {
                          title: resourceForm.title,
                          description: resourceForm.description,
                          type: resourceForm.type,
                          category: resourceForm.category,
                          isActive: resourceForm.isActive,
                        }
                      });
                    } else {
                      createResourceMutation.mutate(resourceForm);
                    }
                  }}
                  className="space-y-4"
                >
                  {!editingResource && (
                    <div className="space-y-2">
                      <Label>파일 업로드</Label>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                        data-testid="input-resource-file"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        data-testid="button-upload-resource"
                      >
                        {isUploading ? (
                          "업로드 중..."
                        ) : resourceForm.fileName ? (
                          <>
                            <FileText className="w-4 h-4 mr-2" />
                            {resourceForm.fileName} ({formatFileSize(resourceForm.fileSize)})
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            파일 선택
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="resource-title">제목</Label>
                    <Input
                      id="resource-title"
                      value={resourceForm.title}
                      onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                      placeholder="자료 제목"
                      required
                      data-testid="input-resource-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resource-description">설명</Label>
                    <Textarea
                      id="resource-description"
                      value={resourceForm.description}
                      onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
                      placeholder="자료 설명 (선택사항)"
                      data-testid="input-resource-description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="resource-type">유형</Label>
                      <Select 
                        value={resourceForm.type} 
                        onValueChange={(value: "file" | "video" | "photo") => setResourceForm({ ...resourceForm, type: value })}
                      >
                        <SelectTrigger data-testid="select-resource-type">
                          <SelectValue placeholder="유형 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="file">문서</SelectItem>
                          <SelectItem value="video">동영상</SelectItem>
                          <SelectItem value="photo">사진</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="resource-category">카테고리</Label>
                      <Input
                        id="resource-category"
                        value={resourceForm.category}
                        onChange={(e) => setResourceForm({ ...resourceForm, category: e.target.value })}
                        placeholder="예: 발표자료"
                        data-testid="input-resource-category"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="resource-active"
                      checked={resourceForm.isActive}
                      onCheckedChange={(checked) => setResourceForm({ ...resourceForm, isActive: checked })}
                      data-testid="switch-resource-active"
                    />
                    <Label htmlFor="resource-active">활성화 (자료실에 표시)</Label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setResourceDialogOpen(false)}>
                      취소
                    </Button>
                    <Button
                      type="submit"
                      disabled={createResourceMutation.isPending || updateResourceMutation.isPending || isUploading}
                      data-testid="button-submit-resource"
                    >
                      {editingResource ? "수정하기" : "등록하기"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {resourcesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : resources && resources.length > 0 ? (
            <div className="space-y-3">
              {resources.map((resource) => {
                const TypeIcon = getTypeIcon(resource.type);
                return (
                  <Card key={resource.id} data-testid={`admin-resource-${resource.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="flex-shrink-0 w-10 h-10 rounded-md bg-muted flex items-center justify-center">
                            <TypeIcon className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold">{resource.title}</h3>
                              <Badge variant="outline">{getTypeLabel(resource.type)}</Badge>
                              {resource.category && <Badge variant="secondary">{resource.category}</Badge>}
                              <Badge variant={resource.isActive ? "default" : "secondary"}>
                                {resource.isActive ? "활성" : "비활성"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{resource.fileName}</p>
                            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                              <span>{formatFileSize(resource.fileSize)}</span>
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {resource.views || 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <Download className="w-3 h-3" />
                                {resource.downloads || 0}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => openEditResource(resource)}
                            data-testid={`button-edit-resource-${resource.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              if (confirm("이 자료를 삭제하시겠습니까?")) {
                                deleteResourceMutation.mutate(resource.id);
                              }
                            }}
                            data-testid={`button-delete-resource-${resource.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <FolderOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">등록된 자료가 없습니다</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
