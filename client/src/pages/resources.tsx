import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  FileText,
  Video,
  Image,
  Download,
  Eye,
  Clock,
  FolderOpen,
  FileIcon,
  Play,
} from "lucide-react";
import type { Resource } from "@shared/schema";

const resourceTypes = [
  { value: "전체", label: "전체", icon: FolderOpen },
  { value: "file", label: "문서", icon: FileText },
  { value: "video", label: "동영상", icon: Video },
  { value: "photo", label: "사진", icon: Image },
];

export default function ResourcesPage() {
  const [selectedType, setSelectedType] = useState("전체");
  const { toast } = useToast();

  const { data: resources, isLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
  });

  const downloadMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      return apiRequest("POST", `/api/resources/${resourceId}/download`, {});
    },
  });

  const filteredResources = selectedType === "전체"
    ? resources
    : resources?.filter(r => r.type === selectedType);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleDownload = (resource: Resource) => {
    downloadMutation.mutate(resource.id);
    const link = document.createElement("a");
    link.href = resource.objectPath;
    link.download = resource.fileName;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: "다운로드 시작",
      description: `${resource.fileName} 다운로드가 시작되었습니다.`,
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video": return Video;
      case "photo": return Image;
      default: return FileText;
    }
  };

  const getTypeBadgeVariant = (type: string): "default" | "secondary" | "outline" => {
    switch (type) {
      case "video": return "default";
      case "photo": return "secondary";
      default: return "outline";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "video": return "동영상";
      case "photo": return "사진";
      default: return "문서";
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div>
        <h1 className="text-2xl font-bold">자료실</h1>
        <p className="text-muted-foreground">포럼 관련 자료를 다운로드하세요</p>
      </div>

      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
          {resourceTypes.map((type) => (
            <TabsTrigger
              key={type.value}
              value={type.value}
              className="flex items-center gap-1.5 whitespace-nowrap"
              data-testid={`tab-${type.value}`}
            >
              <type.icon className="w-4 h-4" />
              <span>{type.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedType} className="mt-6">
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredResources && filteredResources.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map((resource) => {
                const TypeIcon = getTypeIcon(resource.type);
                return (
                  <Card key={resource.id} className="hover-elevate" data-testid={`resource-item-${resource.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-12 h-12 rounded-md bg-muted flex items-center justify-center">
                          <TypeIcon className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <Badge variant={getTypeBadgeVariant(resource.type)}>
                              {getTypeLabel(resource.type)}
                            </Badge>
                            {resource.category && (
                              <Badge variant="outline">{resource.category}</Badge>
                            )}
                          </div>
                          <h3 className="font-semibold truncate" data-testid={`resource-title-${resource.id}`}>
                            {resource.title}
                          </h3>
                          {resource.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {resource.description}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <FileIcon className="w-3 h-3" />
                              {formatFileSize(resource.fileSize)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {resource.views || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <Download className="w-3 h-3" />
                              {resource.downloads || 0}
                            </span>
                          </div>
                          {resource.createdAt && (
                            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              {new Date(resource.createdAt).toLocaleDateString("ko-KR")}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex gap-2">
                        {resource.type === "video" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => window.open(resource.objectPath, "_blank")}
                            data-testid={`button-play-${resource.id}`}
                          >
                            <Play className="w-4 h-4 mr-2" />
                            재생
                          </Button>
                        ) : resource.type === "photo" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => window.open(resource.objectPath, "_blank")}
                            data-testid={`button-view-${resource.id}`}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            보기
                          </Button>
                        ) : null}
                        <Button
                          variant="default"
                          size="sm"
                          className="w-full"
                          onClick={() => handleDownload(resource)}
                          data-testid={`button-download-${resource.id}`}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          다운로드
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <FolderOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">등록된 자료가 없습니다</h3>
                <p className="text-muted-foreground">
                  관리자가 자료를 등록하면 여기에 표시됩니다.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
