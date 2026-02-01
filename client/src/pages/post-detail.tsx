import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Clock,
  Eye,
  ThumbsUp,
  Download,
  FileIcon,
  Paperclip,
} from "lucide-react";
import type { Post, PostAttachment } from "@shared/schema";

interface PostDetailPageProps {
  id: string;
}

export default function PostDetailPage({ id }: PostDetailPageProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: post, isLoading } = useQuery<Post>({
    queryKey: ["/api/posts", id],
  });

  const likePostMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/posts/${id}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "좋아요!",
        description: "이 제안에 공감해주셨습니다.",
      });
    },
  });

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleDownload = (attachment: PostAttachment) => {
    const link = document.createElement("a");
    link.href = attachment.objectPath;
    link.download = attachment.name;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-20 md:pb-8">
        <Skeleton className="h-8 w-32" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <div className="flex gap-2 mt-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-16" />
            </div>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="space-y-6 pb-20 md:pb-8">
        <Button variant="ghost" onClick={() => setLocation("/agora")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          목록으로
        </Button>
        <Card>
          <CardContent className="p-12 text-center">
            <h3 className="text-lg font-semibold mb-2">제안을 찾을 수 없습니다</h3>
            <p className="text-muted-foreground">
              삭제되었거나 존재하지 않는 제안입니다.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const attachments = (post.attachments || []) as PostAttachment[];

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <Button 
        variant="ghost" 
        onClick={() => setLocation("/agora")}
        data-testid="button-back-to-list"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        목록으로
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant="outline">{post.category}</Badge>
            {post.createdAt && (
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {new Date(post.createdAt).toLocaleDateString("ko-KR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            )}
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Eye className="w-4 h-4" />
              조회 {post.views || 0}
            </span>
          </div>
          <CardTitle className="text-2xl" data-testid="post-title">{post.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div 
            className="whitespace-pre-wrap text-foreground leading-relaxed"
            data-testid="post-content"
          >
            {post.content}
          </div>

          {attachments.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Paperclip className="w-4 h-4" />
                  첨부파일 ({attachments.length}개)
                </h4>
                <div className="space-y-2">
                  {attachments.map((attachment, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-md bg-muted"
                      data-testid={`attachment-${index}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileIcon className="w-5 h-5 flex-shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{attachment.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(attachment.size)}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(attachment)}
                        data-testid={`button-download-${index}`}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        다운로드
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="lg"
              onClick={() => likePostMutation.mutate()}
              disabled={likePostMutation.isPending}
              className="gap-2"
              data-testid="button-like-post"
            >
              <ThumbsUp className="w-5 h-5" />
              좋아요 {post.likes || 0}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
