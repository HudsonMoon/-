import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";

function getVisitorId(): string {
  let visitorId = localStorage.getItem("visitorId");
  if (!visitorId) {
    visitorId = "visitor_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem("visitorId", visitorId);
  }
  return visitorId;
}
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Plus, 
  MessageSquare, 
  ThumbsUp, 
  Clock,
  Cpu,
  Zap,
  Leaf,
  Users,
  MessageCircle,
  Eye,
  Paperclip,
  X,
  FileIcon,
  Upload,
  AlertCircle
} from "lucide-react";
import type { Post, PostAttachment } from "@shared/schema";

const categories = [
  { value: "전체", label: "전체", icon: MessageSquare },
  { value: "반도체/AI", label: "반도체/AI", icon: Cpu },
  { value: "에너지/인프라", label: "에너지/인프라", icon: Zap },
  { value: "농생명/스마트팜", label: "농생명/스마트팜", icon: Leaf },
  { value: "지역소멸/통합돌봄", label: "지역소멸/통합돌봄", icon: Users },
  { value: "자유토론", label: "자유토론", icon: MessageCircle },
];

const MAX_CONTENT_LENGTH = 5000;
const MAX_FILES = 10;
const MAX_FILE_SIZE = 30 * 1024 * 1024; // 30MB

interface UploadedFile {
  name: string;
  size: number;
  contentType: string;
  objectPath: string;
}

export default function AgoraPage() {
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPost, setNewPost] = useState({ title: "", content: "", category: "반도체/AI" });
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [visitorId, setVisitorId] = useState<string>("");
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setVisitorId(getVisitorId());
  }, []);

  const { data: posts, isLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData: { title: string; content: string; category: string; attachments: UploadedFile[] }) => {
      return apiRequest("POST", "/api/posts", postData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setIsDialogOpen(false);
      setNewPost({ title: "", content: "", category: "반도체/AI" });
      setUploadedFiles([]);
      toast({
        title: "제안이 등록되었습니다",
        description: "다른 멤버들의 의견을 기다려보세요.",
      });
    },
  });

  const likePostMutation = useMutation({
    mutationFn: async ({ postId, action }: { postId: string; action: "like" | "unlike" }) => {
      const endpoint = action === "like" ? `/api/posts/${postId}/like` : `/api/posts/${postId}/unlike`;
      return apiRequest("POST", endpoint, { visitorId });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setLikedPosts(prev => {
        const newSet = new Set(prev);
        if (variables.action === "like") {
          newSet.add(variables.postId);
        } else {
          newSet.delete(variables.postId);
        }
        return newSet;
      });
    },
  });

  useEffect(() => {
    if (posts && visitorId) {
      posts.forEach(async (post) => {
        try {
          const res = await fetch(`/api/posts/${post.id}/liked?visitorId=${encodeURIComponent(visitorId)}`);
          if (res.ok) {
            const { liked } = await res.json();
            if (liked) {
              setLikedPosts(prev => new Set(prev).add(post.id));
            }
          }
        } catch (error) {
          // Ignore errors
        }
      });
    }
  }, [posts, visitorId]);

  const filteredPosts = selectedCategory === "전체" 
    ? posts 
    : posts?.filter(post => post.category === selectedCategory);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_CONTENT_LENGTH) {
      setNewPost({ ...newPost, content: value });
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const filesToUpload = Array.from(files);
    
    // Check file count limit
    if (uploadedFiles.length + filesToUpload.length > MAX_FILES) {
      toast({
        title: "파일 개수 초과",
        description: `최대 ${MAX_FILES}개까지 첨부할 수 있습니다.`,
        variant: "destructive",
      });
      return;
    }

    // Check file size
    for (const file of filesToUpload) {
      if (file.size > MAX_FILE_SIZE) {
        toast({
          title: "파일 크기 초과",
          description: `${file.name}: 파일 크기는 30MB 이하만 가능합니다.`,
          variant: "destructive",
        });
        return;
      }
    }

    setIsUploading(true);

    try {
      const newFiles: UploadedFile[] = [];
      
      for (const file of filesToUpload) {
        // Step 1: Request presigned URL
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

        // Step 2: Upload file directly to presigned URL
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

        newFiles.push({
          name: file.name,
          size: file.size,
          contentType: file.type || "application/octet-stream",
          objectPath,
        });
      }

      setUploadedFiles([...uploadedFiles, ...newFiles]);
      toast({
        title: "파일 업로드 완료",
        description: `${newFiles.length}개 파일이 첨부되었습니다.`,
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

  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleCreatePost = () => {
    if (!newPost.title.trim() || !newPost.content.trim()) {
      toast({
        title: "입력 오류",
        description: "제목과 내용을 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }
    createPostMutation.mutate({
      ...newPost,
      attachments: uploadedFiles,
    });
  };

  const handleDialogClose = (open: boolean) => {
    if (!open) {
      setNewPost({ title: "", content: "", category: "반도체/AI" });
      setUploadedFiles([]);
    }
    setIsDialogOpen(open);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">아고라</h1>
          <p className="text-muted-foreground">정책 아이디어를 제안하고 토론하세요</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-post">
              <Plus className="w-4 h-4 mr-2" />
              새 제안
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>새 제안 작성</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="category">카테고리</Label>
                <Select 
                  value={newPost.category} 
                  onValueChange={(value) => setNewPost({ ...newPost, category: value })}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="카테고리 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(1).map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">제목</Label>
                <Input
                  id="title"
                  placeholder="제안 제목을 입력하세요"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  data-testid="input-post-title"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="content">내용</Label>
                  <span className={`text-xs ${newPost.content.length >= MAX_CONTENT_LENGTH ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {newPost.content.length.toLocaleString()} / {MAX_CONTENT_LENGTH.toLocaleString()}자
                  </span>
                </div>
                <Textarea
                  id="content"
                  placeholder="정책 아이디어나 제안 내용을 상세히 작성해주세요"
                  value={newPost.content}
                  onChange={handleContentChange}
                  rows={6}
                  data-testid="input-post-content"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>파일 첨부</Label>
                  <span className="text-xs text-muted-foreground">
                    {uploadedFiles.length} / {MAX_FILES}개
                  </span>
                </div>
                
                <div className="rounded-md border border-dashed p-4 bg-muted/30">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <AlertCircle className="w-5 h-5 text-muted-foreground" />
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>최대 <strong>{MAX_FILES}개</strong> 파일, 각 파일 <strong>30MB</strong> 이하</p>
                      <p>문서, 이미지, PDF 등 다양한 형식 지원</p>
                    </div>
                  </div>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  className="hidden"
                  data-testid="input-file-upload"
                />
                
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading || uploadedFiles.length >= MAX_FILES}
                  data-testid="button-file-upload"
                >
                  {isUploading ? (
                    <>업로드 중...</>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      파일 선택
                    </>
                  )}
                </Button>

                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    {uploadedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 rounded-md bg-muted"
                        data-testid={`uploaded-file-${index}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileIcon className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                          <span className="text-sm truncate">{file.name}</span>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            ({formatFileSize(file.size)})
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeFile(index)}
                          data-testid={`button-remove-file-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => handleDialogClose(false)}>
                취소
              </Button>
              <Button 
                onClick={handleCreatePost} 
                disabled={createPostMutation.isPending || isUploading}
                data-testid="button-submit-post"
              >
                {createPostMutation.isPending ? "등록 중..." : "등록하기"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
          {categories.map((cat) => (
            <TabsTrigger 
              key={cat.value} 
              value={cat.value}
              className="flex items-center gap-1.5 whitespace-nowrap"
              data-testid={`tab-${cat.value}`}
            >
              <cat.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{cat.label}</span>
              <span className="sm:hidden">{cat.label.split("/")[0]}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-5 w-20 mb-2" />
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredPosts && filteredPosts.length > 0 ? (
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const attachments = (post.attachments || []) as PostAttachment[];
                return (
                  <Card key={post.id} className="hover-elevate" data-testid={`post-item-${post.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <Badge variant="outline">{post.category}</Badge>
                            {post.createdAt && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(post.createdAt).toLocaleDateString("ko-KR")}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {post.views || 0}
                            </span>
                            {attachments.length > 0 && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Paperclip className="w-3 h-3" />
                                {attachments.length}
                              </span>
                            )}
                          </div>
                          <Link href={`/agora/${post.id}`}>
                            <h3 className="font-semibold text-lg mb-2 hover:text-primary cursor-pointer">
                              {post.title}
                            </h3>
                          </Link>
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {post.content}
                          </p>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              const isLiked = likedPosts.has(post.id);
                              likePostMutation.mutate({ postId: post.id, action: isLiked ? "unlike" : "like" });
                            }}
                            disabled={likePostMutation.isPending}
                            data-testid={`button-like-${post.id}`}
                            className={likedPosts.has(post.id) ? "text-primary" : ""}
                          >
                            <ThumbsUp className={`w-5 h-5 ${likedPosts.has(post.id) ? "fill-primary" : ""}`} />
                          </Button>
                          <span className="text-sm font-medium">{post.likes}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">아직 제안이 없습니다</h3>
                <p className="text-muted-foreground mb-4">
                  첫 번째 정책 아이디어를 제안해보세요!
                </p>
                <Button onClick={() => setIsDialogOpen(true)} data-testid="button-first-post">
                  <Plus className="w-4 h-4 mr-2" />
                  첫 제안 작성하기
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
