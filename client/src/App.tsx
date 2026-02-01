import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TopNavigation, BottomNavigation } from "@/components/layout/navigation";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import AgoraPage from "@/pages/agora";
import PostDetailPage from "@/pages/post-detail";
import ResourcesPage from "@/pages/resources";
import EventsPage from "@/pages/events";
import InsightPage from "@/pages/insight";
import MembersPage from "@/pages/members";
import ProfilePage from "@/pages/profile";
import AdminPage from "@/pages/admin";
import AdminLoginPage from "@/pages/admin-login";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/agora" component={AgoraPage} />
      <Route path="/agora/:id">{(params) => <PostDetailPage id={params.id} />}</Route>
      <Route path="/resources" component={ResourcesPage} />
      <Route path="/events" component={EventsPage} />
      <Route path="/events/:id" component={EventsPage} />
      <Route path="/insight" component={InsightPage} />
      <Route path="/members" component={MembersPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/admin-login" component={AdminLoginPage} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <TopNavigation />
          <main className="container mx-auto px-4 py-6 max-w-7xl">
            <Router />
          </main>
          <BottomNavigation />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
