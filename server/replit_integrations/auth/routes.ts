import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";

// Register auth-specific routes
export function registerAuthRoutes(app: Express): void {
  // Get current authenticated user (supports both Replit Auth and session-based admin login)
  app.get("/api/auth/user", async (req: any, res) => {
    try {
      // Check for session-based admin login first
      if (req.session?.userId && req.session?.isAdmin) {
        const user = await authStorage.getUser(req.session.userId);
        if (user) {
          return res.json(user);
        }
      }
      
      // Fall back to Replit Auth
      if (req.user?.claims?.sub) {
        const userId = req.user.claims.sub;
        const user = await authStorage.getUser(userId);
        return res.json(user);
      }
      
      // Not authenticated
      return res.status(401).json({ message: "Unauthorized" });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
