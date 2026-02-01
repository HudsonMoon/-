import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPostSchema, insertEventSchema, insertAnnouncementSchema, insertEventRegistrationSchema, insertResourceSchema } from "@shared/schema";
import { isAuthenticated } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

// Hardcoded admin credentials
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "moon0111";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Register Object Storage routes for file uploads
  registerObjectStorageRoutes(app);
  
  // Admin login with hardcoded credentials
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        // Find or create admin user
        let adminUser = await storage.getUserByEmail("admin@jeonbuk-forum.kr");
        
        if (!adminUser) {
          // Create admin user if not exists
          adminUser = await storage.createUser({
            id: "admin-user-id",
            email: "admin@jeonbuk-forum.kr",
            firstName: "관리자",
            lastName: "",
            profileImageUrl: null,
            isAdmin: true,
            organization: "전북 미래혁신 포럼",
            expertise: "시스템 관리",
            bio: "포럼 관리자입니다.",
            points: 0,
          });
        }
        
        // Set session
        (req.session as any).userId = adminUser.id;
        (req.session as any).isAdmin = true;
        (req.session as any).user = {
          claims: {
            sub: adminUser.id,
            email: adminUser.email,
            first_name: adminUser.firstName,
            last_name: adminUser.lastName,
          }
        };
        
        res.json({ success: true, user: adminUser });
      } else {
        res.status(401).json({ message: "아이디 또는 비밀번호가 올바르지 않습니다." });
      }
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "로그인 처리 중 오류가 발생했습니다." });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "로그아웃 실패" });
      }
      res.json({ success: true });
    });
  });

  // Public routes
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.get("/api/posts", async (req, res) => {
    try {
      const posts = await storage.getPosts();
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  app.get("/api/posts/:id", async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      // Increment view count
      await storage.incrementViews(req.params.id);
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch post" });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      const authorId = (req as any).user?.claims?.sub;
      const post = await storage.createPost(validatedData, authorId);
      res.status(201).json(post);
    } catch (error) {
      res.status(400).json({ error: "Invalid post data" });
    }
  });

  app.post("/api/posts/:id/like", async (req, res) => {
    try {
      const visitorId = req.body.visitorId || (req as any).user?.claims?.sub;
      if (!visitorId) {
        return res.status(400).json({ error: "Visitor ID required" });
      }
      const post = await storage.likePostByUser(req.params.id, visitorId);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to like post" });
    }
  });

  app.post("/api/posts/:id/unlike", async (req, res) => {
    try {
      const visitorId = req.body.visitorId || (req as any).user?.claims?.sub;
      if (!visitorId) {
        return res.status(400).json({ error: "Visitor ID required" });
      }
      const post = await storage.unlikePostByUser(req.params.id, visitorId);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to unlike post" });
    }
  });

  app.get("/api/posts/:id/liked", async (req, res) => {
    try {
      const visitorId = req.query.visitorId as string;
      if (!visitorId) {
        return res.json({ liked: false });
      }
      const liked = await storage.hasUserLikedPost(req.params.id, visitorId);
      res.json({ liked });
    } catch (error) {
      res.status(500).json({ error: "Failed to check like status" });
    }
  });

  app.get("/api/posts/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getComments(req.params.id);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  app.post("/api/event-registrations", async (req, res) => {
    try {
      const validatedData = insertEventRegistrationSchema.parse(req.body);
      const userId = (req as any).user?.claims?.sub;
      const registration = await storage.createEventRegistration(validatedData, userId);
      res.status(201).json(registration);
    } catch (error) {
      res.status(400).json({ error: "Invalid registration data" });
    }
  });

  app.get("/api/announcements", async (req, res) => {
    try {
      const announcements = await storage.getActiveAnnouncements();
      res.json(announcements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  app.get("/api/announcements/popup", async (req, res) => {
    try {
      const visitorId = req.query.visitorId as string;
      const popupAnnouncements = await storage.getActivePopupAnnouncements();
      
      if (!visitorId) {
        return res.json(popupAnnouncements);
      }

      const undismissed = [];
      for (const announcement of popupAnnouncements) {
        const hasDismissed = await storage.hasDismissedAnnouncement(announcement.id, visitorId);
        if (!hasDismissed) {
          undismissed.push(announcement);
        }
      }
      res.json(undismissed);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch popup announcements" });
    }
  });

  app.post("/api/announcements/:id/dismiss", async (req, res) => {
    try {
      const visitorId = req.body.visitorId;
      if (!visitorId) {
        return res.status(400).json({ error: "Visitor ID required" });
      }
      const dismissed = await storage.dismissAnnouncement(req.params.id, visitorId);
      res.json(dismissed);
    } catch (error) {
      res.status(500).json({ error: "Failed to dismiss announcement" });
    }
  });

  // Admin routes - require authentication and admin status
  const isAdmin = async (req: any, res: any, next: any) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const user = await storage.getUser(userId);
      if (!user?.isAdmin) {
        return res.status(403).json({ error: "Forbidden: Admin access required" });
      }
      next();
    } catch (error) {
      res.status(500).json({ error: "Failed to verify admin status" });
    }
  };

  // Admin: Create event
  app.post("/api/admin/events", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const validatedData = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid event data" });
    }
  });

  // Admin: Update event
  app.put("/api/admin/events/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const event = await storage.updateEvent(req.params.id as string, req.body);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Failed to update event" });
    }
  });

  // Admin: Delete event
  app.delete("/api/admin/events/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteEvent(req.params.id as string);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  // Admin: Get all announcements
  app.get("/api/admin/announcements", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const announcements = await storage.getAnnouncements();
      res.json(announcements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // Admin: Create announcement
  app.post("/api/admin/announcements", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const validatedData = insertAnnouncementSchema.parse(req.body);
      const announcement = await storage.createAnnouncement(validatedData);
      res.status(201).json(announcement);
    } catch (error) {
      res.status(400).json({ error: "Invalid announcement data" });
    }
  });

  // Admin: Update announcement
  app.put("/api/admin/announcements/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const announcement = await storage.updateAnnouncement(req.params.id as string, req.body);
      if (!announcement) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      res.json(announcement);
    } catch (error) {
      res.status(400).json({ error: "Failed to update announcement" });
    }
  });

  // Admin: Delete announcement
  app.delete("/api/admin/announcements/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteAnnouncement(req.params.id as string);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete announcement" });
    }
  });

  // Admin: Delete post
  app.delete("/api/admin/posts/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deletePost(req.params.id as string);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // Admin: Get event registrations
  app.get("/api/admin/events/:id/registrations", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const registrations = await storage.getEventRegistrations(req.params.id as string);
      res.json(registrations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  });

  // Public: Get active resources
  app.get("/api/resources", async (req, res) => {
    try {
      const resources = await storage.getActiveResources();
      res.json(resources);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resources" });
    }
  });

  // Public: Get resource by id (increments view count)
  app.get("/api/resources/:id", async (req, res) => {
    try {
      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      await storage.incrementResourceViews(req.params.id);
      res.json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resource" });
    }
  });

  // Public: Increment download count
  app.post("/api/resources/:id/download", async (req, res) => {
    try {
      const resource = await storage.incrementResourceDownloads(req.params.id);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to increment downloads" });
    }
  });

  // Admin: Get all resources (including inactive)
  app.get("/api/admin/resources", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const resources = await storage.getResources();
      res.json(resources);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resources" });
    }
  });

  // Admin: Create resource
  app.post("/api/admin/resources", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const validatedData = insertResourceSchema.parse(req.body);
      const resource = await storage.createResource(validatedData);
      res.status(201).json(resource);
    } catch (error) {
      console.error("Create resource error:", error);
      res.status(400).json({ error: "Invalid resource data" });
    }
  });

  // Admin: Update resource
  app.put("/api/admin/resources/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const resource = await storage.updateResource(req.params.id as string, req.body);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(400).json({ error: "Failed to update resource" });
    }
  });

  // Admin: Delete resource
  app.delete("/api/admin/resources/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteResource(req.params.id as string);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete resource" });
    }
  });

  return httpServer;
}
