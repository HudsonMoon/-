import { 
  type User, type UpsertUser,
  type Post, type InsertPost,
  type Comment, type InsertComment,
  type Event, type InsertEvent,
  type EventRegistration, type InsertEventRegistration,
  type Announcement, type InsertAnnouncement,
  type Resource, type InsertResource,
  type PostLike, type DismissedAnnouncement,
  users, posts, comments, events, eventRegistrations, announcements, resources, postLikes, dismissedAnnouncements
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: UpsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  setUserAdmin(id: string, isAdmin: boolean): Promise<User | undefined>;

  getPosts(): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost, authorId?: string): Promise<Post>;
  likePost(id: string): Promise<Post | undefined>;
  incrementViews(id: string): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;

  getComments(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  getEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;

  getEventRegistrations(eventId: string): Promise<EventRegistration[]>;
  createEventRegistration(registration: InsertEventRegistration, userId?: string): Promise<EventRegistration>;

  getAnnouncements(): Promise<Announcement[]>;
  getActiveAnnouncements(): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined>;
  deleteAnnouncement(id: string): Promise<boolean>;

  getResources(): Promise<Resource[]>;
  getActiveResources(): Promise<Resource[]>;
  getResource(id: string): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: string, resource: Partial<InsertResource>): Promise<Resource | undefined>;
  deleteResource(id: string): Promise<boolean>;
  incrementResourceViews(id: string): Promise<Resource | undefined>;
  incrementResourceDownloads(id: string): Promise<Resource | undefined>;

  hasUserLikedPost(postId: string, visitorId: string): Promise<boolean>;
  likePostByUser(postId: string, visitorId: string): Promise<Post | undefined>;
  unlikePostByUser(postId: string, visitorId: string): Promise<Post | undefined>;

  getActivePopupAnnouncements(): Promise<Announcement[]>;
  hasDismissedAnnouncement(announcementId: string, visitorId: string): Promise<boolean>;
  dismissAnnouncement(announcementId: string, visitorId: string): Promise<DismissedAnnouncement>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.points));
  }

  async setUserAdmin(id: string, isAdmin: boolean): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ isAdmin, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getPosts(): Promise<Post[]> {
    return await db.select().from(posts).orderBy(desc(posts.createdAt));
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async createPost(insertPost: InsertPost, authorId?: string): Promise<Post> {
    const [post] = await db.insert(posts).values({ ...insertPost, authorId }).returning();
    return post;
  }

  async likePost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    if (!post) return undefined;
    const [updated] = await db
      .update(posts)
      .set({ likes: (post.likes || 0) + 1 })
      .where(eq(posts.id, id))
      .returning();
    return updated;
  }

  async incrementViews(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    if (!post) return undefined;
    const [updated] = await db
      .update(posts)
      .set({ views: (post.views || 0) + 1 })
      .where(eq(posts.id, id))
      .returning();
    return updated;
  }

  async deletePost(id: string): Promise<boolean> {
    const result = await db.delete(posts).where(eq(posts.id, id));
    return true;
  }

  async getComments(postId: string): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.postId, postId)).orderBy(desc(comments.createdAt));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(comments).values(insertComment).returning();
    return comment;
  }

  async getEvents(): Promise<Event[]> {
    return await db.select().from(events).orderBy(desc(events.date));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  async updateEvent(id: string, updateData: Partial<InsertEvent>): Promise<Event | undefined> {
    const [event] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, id))
      .returning();
    return event;
  }

  async deleteEvent(id: string): Promise<boolean> {
    await db.delete(events).where(eq(events.id, id));
    return true;
  }

  async getEventRegistrations(eventId: string): Promise<EventRegistration[]> {
    return await db.select().from(eventRegistrations).where(eq(eventRegistrations.eventId, eventId));
  }

  async createEventRegistration(insertRegistration: InsertEventRegistration, userId?: string): Promise<EventRegistration> {
    const [registration] = await db.insert(eventRegistrations).values({ ...insertRegistration, userId }).returning();
    return registration;
  }

  async getAnnouncements(): Promise<Announcement[]> {
    return await db.select().from(announcements).orderBy(desc(announcements.createdAt));
  }

  async getActiveAnnouncements(): Promise<Announcement[]> {
    return await db.select().from(announcements).where(eq(announcements.isActive, true)).orderBy(desc(announcements.createdAt));
  }

  async createAnnouncement(insertAnnouncement: InsertAnnouncement): Promise<Announcement> {
    const [announcement] = await db.insert(announcements).values(insertAnnouncement).returning();
    return announcement;
  }

  async updateAnnouncement(id: string, updateData: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    const [announcement] = await db
      .update(announcements)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(announcements.id, id))
      .returning();
    return announcement;
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    await db.delete(announcements).where(eq(announcements.id, id));
    return true;
  }

  async getResources(): Promise<Resource[]> {
    return await db.select().from(resources).orderBy(desc(resources.createdAt));
  }

  async getActiveResources(): Promise<Resource[]> {
    return await db.select().from(resources).where(eq(resources.isActive, true)).orderBy(desc(resources.createdAt));
  }

  async getResource(id: string): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    return resource;
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const [resource] = await db.insert(resources).values(insertResource).returning();
    return resource;
  }

  async updateResource(id: string, updateData: Partial<InsertResource>): Promise<Resource | undefined> {
    const [resource] = await db
      .update(resources)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(resources.id, id))
      .returning();
    return resource;
  }

  async deleteResource(id: string): Promise<boolean> {
    await db.delete(resources).where(eq(resources.id, id));
    return true;
  }

  async incrementResourceViews(id: string): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    if (!resource) return undefined;
    const [updated] = await db
      .update(resources)
      .set({ views: (resource.views || 0) + 1 })
      .where(eq(resources.id, id))
      .returning();
    return updated;
  }

  async incrementResourceDownloads(id: string): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    if (!resource) return undefined;
    const [updated] = await db
      .update(resources)
      .set({ downloads: (resource.downloads || 0) + 1 })
      .where(eq(resources.id, id))
      .returning();
    return updated;
  }

  async hasUserLikedPost(postId: string, visitorId: string): Promise<boolean> {
    const [existing] = await db.select().from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, visitorId)));
    return !!existing;
  }

  async likePostByUser(postId: string, visitorId: string): Promise<Post | undefined> {
    const hasLiked = await this.hasUserLikedPost(postId, visitorId);
    if (hasLiked) {
      return await this.getPost(postId);
    }

    await db.insert(postLikes).values({ postId, userId: visitorId });

    const [post] = await db.select().from(posts).where(eq(posts.id, postId));
    if (!post) return undefined;
    const [updated] = await db
      .update(posts)
      .set({ likes: (post.likes || 0) + 1 })
      .where(eq(posts.id, postId))
      .returning();
    return updated;
  }

  async unlikePostByUser(postId: string, visitorId: string): Promise<Post | undefined> {
    const hasLiked = await this.hasUserLikedPost(postId, visitorId);
    if (!hasLiked) {
      return await this.getPost(postId);
    }

    await db.delete(postLikes).where(and(eq(postLikes.postId, postId), eq(postLikes.userId, visitorId)));

    const [post] = await db.select().from(posts).where(eq(posts.id, postId));
    if (!post) return undefined;
    const [updated] = await db
      .update(posts)
      .set({ likes: Math.max((post.likes || 0) - 1, 0) })
      .where(eq(posts.id, postId))
      .returning();
    return updated;
  }

  async getActivePopupAnnouncements(): Promise<Announcement[]> {
    return await db.select().from(announcements)
      .where(and(eq(announcements.isActive, true), eq(announcements.isPopup, true)))
      .orderBy(desc(announcements.createdAt));
  }

  async hasDismissedAnnouncement(announcementId: string, visitorId: string): Promise<boolean> {
    const [existing] = await db.select().from(dismissedAnnouncements)
      .where(and(eq(dismissedAnnouncements.announcementId, announcementId), eq(dismissedAnnouncements.visitorId, visitorId)));
    return !!existing;
  }

  async dismissAnnouncement(announcementId: string, visitorId: string): Promise<DismissedAnnouncement> {
    const [dismissed] = await db.insert(dismissedAnnouncements)
      .values({ announcementId, visitorId })
      .returning();
    return dismissed;
  }
}

export const storage = new DatabaseStorage();
