import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHero } from "@/components/PageHero";
import { RequestCard } from "@/components/RequestCard";
import {
  getNotifications,
  getRequests,
  getCurrentUser,
  getSession,
  type HelpRequest,
  type Notification,
  type User,
} from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — HelpHub AI" },
      { name: "description", content: "Your HelpHub AI dashboard with active requests, notifications, and community signals." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [notes, setNotes] = useState<Notification[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);

        // Check if user is authenticated
        const session = getSession();
        if (!session) {
          window.location.href = '/onboarding';
          return;
        }

        // Load user data
        const currentUser = await getCurrentUser();
        setUser(currentUser);

        // Load requests and notifications in parallel
        const [requestsResult, notificationsResult] = await Promise.all([
          getRequests({ limit: 6 }),
          getNotifications()
        ]);

        setRequests(requestsResult.data);
        setNotes(notificationsResult.slice(0, 4));

      } catch (err: any) {
        setError(err.message || "Failed to load dashboard");
        console.error("Dashboard error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-4"></div>
          <div className="h-12 bg-muted rounded w-1/2 mb-6"></div>
          <div className="h-4 bg-muted rounded w-3/4 mb-8"></div>
          <div className="flex gap-3">
            <div className="h-10 bg-muted rounded-full w-32"></div>
            <div className="h-10 bg-muted rounded-full w-32"></div>
            <div className="h-10 bg-muted rounded-full w-24"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-4">Error Loading Dashboard</h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const open = requests.filter((r) => r.status === "Open").length;
  const solved = requests.filter((r) => r.status === "Solved").length;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <PageHero
        eyebrow="Dashboard"
        title={<>Welcome back, {user?.name ?? "Community member"}.</>}
        description="Track active requests, follow community signals, and jump into the next conversation that needs you."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/create" className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-medium">Create request</Link>
          <Link to="/explore" className="px-5 py-2.5 rounded-full bg-white/10 text-ink-foreground font-medium border border-white/15">Explore feed</Link>
          <Link to="/messages" className="px-5 py-2.5 rounded-full bg-white/10 text-ink-foreground font-medium border border-white/15">Messages</Link>
        </div>
      </PageHero>

      <section className="grid md:grid-cols-4 gap-4">
        <KPI label="Active requests" value={open} />
        <KPI label="Solved" value={solved} />
        <KPI label="Helpers online" value={12} />
        <KPI label="Trust pulse" value="100%" />
      </section>

      <section className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
        <div>
          <div className="flex items-end justify-between mb-5">
            <h2 className="text-2xl font-extrabold">Recent community requests</h2>
            <Link to="/explore" className="text-sm text-primary font-medium">View all →</Link>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {requests.slice(0, 4).map((request) => (
              <RequestCard key={request._id} request={request} />
            ))}
          </div>
        </div>

        <aside className="panel-cream p-6">
          <div className="eyebrow mb-3">Live updates</div>
          <h3 className="text-2xl font-extrabold">Notifications</h3>
          <ul className="mt-5 space-y-3">
            {notes.map((n) => (
              <li key={n._id} className="rounded-xl border border-border p-4">
                <div className="font-semibold text-sm">{n.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{n.type} • {new Date(n.createdAt).toLocaleString()}</div>
              </li>
            ))}
          </ul>
          <Link to="/notifications" className="mt-5 inline-block text-sm text-primary font-medium">Open notification center →</Link>
        </aside>
      </section>
    </div>
  );
}

function KPI({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="panel-cream p-5">
      <div className="eyebrow text-[0.65rem]">{label}</div>
      <div className="font-display text-3xl font-extrabold mt-2">{value}</div>
    </div>
  );
}
