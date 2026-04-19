import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getSession, getCurrentUser, logout, type User } from "@/lib/store";
import { Avatar } from "@/components/Avatar";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/ai-center", label: "AI Center" },
] as const;

export function Header() {
  const { location } = useRouterState();
  const path = location.pathname;
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const session = getSession();
      if (session) {
        try {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
        } catch (error) {
          // Token might be invalid, clear it
          logout();
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
    window.location.href = '/';
  };

  if (isLoading) {
    return (
      <header className="sticky top-0 z-30 backdrop-blur-md bg-background/70 border-b border-border/60">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold">
              H
            </div>
            <span className="font-display font-bold text-lg">HelpHub AI</span>
          </Link>
          <div className="h-8 w-20 bg-muted animate-pulse rounded"></div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-background/70 border-b border-border/60">
      <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold">
            H
          </div>
          <span className="font-display font-bold text-lg">HelpHub AI</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((item) => {
            const active =
              item.to === "/" ? path === "/" : path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  "px-4 py-2 rounded-full text-sm font-medium transition-colors " +
                  (active
                    ? "bg-tag text-tag-foreground"
                    : "text-muted-foreground hover:text-foreground")
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-sm text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Live community signals
          </span>
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-2">
                <Avatar initials={user.initials} hue={user.avatarHue} size={32} />
                <span className="hidden sm:inline text-sm font-medium">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-full text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/onboarding"
              className="px-4 py-2 rounded-full bg-ink text-ink-foreground text-sm font-medium hover:opacity-90 transition"
            >
              Join the platform
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
