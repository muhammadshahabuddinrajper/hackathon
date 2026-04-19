import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { PageHero } from "@/components/PageHero";
import { getSession, getCurrentUser, getLeaderboard, type User } from "@/lib/store";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — HelpHub AI" },
      { name: "description", content: "Trust score, contribution count, and badges create visible momentum for reliable helpers." },
    ],
  }),
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      const session = getSession();
      if (!session) {
        window.location.href = '/onboarding';
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);

        const leaderboardData = await getLeaderboard();
        setLeaderboard(leaderboardData);
      } catch (err) {
        window.location.href = '/onboarding';
      }
    };

    checkAuth();
  }, []);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <PageHero
        eyebrow="Leaderboard"
        title={<>Recognize the people who keep the community moving.</>}
        description="Trust score, contribution count, and badges create visible momentum for reliable helpers."
      />

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="panel-cream p-8">
          <div className="eyebrow mb-3">Top helpers</div>
          <h2 className="text-3xl font-extrabold mb-6">Rankings</h2>
          <ul className="space-y-3">
            {leaderboard.map((u, i) => (
              <li key={u._id} className="rounded-2xl border border-border p-5 flex items-center gap-4">
                <Avatar initials={u.initials} hue={u.avatarHue || 0} size={48} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold">#{i + 1} {u.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{u.skills.join(", ")}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{u.trust}%</div>
                  <div className="text-xs text-muted-foreground">{u.contributions} contributions</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel-cream p-8">
          <div className="eyebrow mb-3">Badge system</div>
          <h2 className="text-3xl font-extrabold mb-6">Trust and achievement</h2>
          <ul className="space-y-4">
            {leaderboard.map((u) => (
              <li key={u._id} className="rounded-2xl border border-border p-5">
                <div className="font-bold">{u.name}</div>
                <div className="text-sm text-muted-foreground mt-0.5">{u.badges.join(" • ")}</div>
                <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${u.trust}%`,
                      background: "linear-gradient(90deg, oklch(0.78 0.15 70), var(--primary))",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
