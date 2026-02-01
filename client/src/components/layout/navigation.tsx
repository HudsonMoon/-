import { Link, useLocation } from "wouter";
import { Home, MessageSquare, Calendar, Lightbulb, Users, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", label: "홈", icon: Home },
  { path: "/agora", label: "아고라", icon: MessageSquare },
  { path: "/events", label: "행사", icon: Calendar },
  { path: "/insight", label: "인사이트", icon: Lightbulb },
  { path: "/members", label: "멤버", icon: Users },
];

export function TopNavigation() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-4 px-4 mx-auto max-w-7xl">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary">
            <span className="text-lg font-bold text-primary-foreground">JB</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold leading-tight">전북 미래 연결</h1>
            <p className="text-xs text-muted-foreground">Jeonbuk Future Link</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors hover-elevate",
                location === item.path
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`nav-link-${item.label}`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/profile"
          className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors hover-elevate"
          data-testid="nav-link-profile"
        >
          <User className="w-5 h-5" />
          <span className="hidden sm:inline">마이페이지</span>
        </Link>
      </div>
    </header>
  );
}

export function BottomNavigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background border-t">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={cn(
              "flex flex-col items-center justify-center flex-1 h-full gap-1 text-xs font-medium transition-colors",
              location === item.path
                ? "text-primary"
                : "text-muted-foreground"
            )}
            data-testid={`bottom-nav-${item.label}`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
