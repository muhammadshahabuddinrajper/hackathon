import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageHero } from "@/components/PageHero";
import { getSession, getCurrentUser, getRequests, getLeaderboard, type User, type HelpRequest } from "@/lib/store";

export const Route = createFileRoute("/ai-center")({
  head: () => ({
    meta: [
      { title: "AI Center — HelpHub AI" },
      { name: "description", content: "AI-like insights summarize demand trends, helper readiness, urgency signals, and request recommendations." },
    ],
  }),
  component: AICenterPage,
});

function AICenterPage() {
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [trustedHelpers, setTrustedHelpers] = useState(0);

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

        const allRequests = await getRequests();
        setRequests(allRequests);

        const leaderboard = await getLeaderboard();
        setTrustedHelpers(leaderboard.filter((u) => u.trustScore >= 80).length);
      } catch (err) {
        window.location.href = '/onboarding';
      }
    };

    checkAuth();
  }, []);

  const trend = useMemo(() => {
    const counts = new Map<string, number>();
    requests.forEach((r) => counts.set(r.category, (counts.get(r.category) ?? 0) + 1));
    let top = "—"; let max = 0;
    counts.forEach((v, k) => { if (v > max) { max = v; top = k; } });
    return top;
  }, [requests]);

  const high = requests.filter((r) => r.urgency === "High").length;

  function summary(r: HelpRequest) {
    if (r.category === "Web Development") return "Responsive layout issue with a short deadline. Best helpers are frontend mentors comfortable with CSS grids and media queries.";
    if (r.category === "Design") return "A visual design critique request where feedback on hierarchy, spacing, and messaging would create the most value.";
    if (r.category === "Career") return "Career coaching request focused on confidence-building, behavioral answers, and entry-level frontend interviews.";
    return `${r.category} request with ${r.urgency.toLowerCase()} urgency. Best suited for members with relevant expertise.`;
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <PageHero
        eyebrow="AI Center"
        title={<>See what the platform intelligence is noticing.</>}
        description="AI-like insights summarize demand trends, helper readiness, urgency signals, and request recommendations."
      />

      <section className="grid md:grid-cols-3 gap-5">
        <SignalCard label="Trend pulse" value={trend} desc="Most common support area based on active community requests." />
        <SignalCard label="Urgency watch" value={String(high)} desc="Requests currently flagged high priority by the urgency detector." />
        <SignalCard label="Mentor pool" value={String(trustedHelpers)} desc="Trusted helpers with strong response history and contribution signals." />
      </section>

      <section className="panel-cream p-8 md:p-10">
        <div className="eyebrow mb-3">AI recommendations</div>
        <h2 className="text-3xl font-extrabold mb-6">Requests needing attention</h2>
        <ul className="space-y-3">
          {requests.map((r) => (
            <li key={r.id} className="rounded-2xl border border-border p-5">
              <div className="font-bold">{r.title}</div>
              <p className="text-sm text-muted-foreground mt-2">{summary(r)}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <span className="chip">{r.category}</span>
                <span className={r.urgency === "High" ? "chip chip-danger" : r.urgency === "Medium" ? "chip chip-warning" : "chip chip-success"}>{r.urgency}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function SignalCard({ label, value, desc }: { label: string; value: string; desc: string }) {
  return (
    <div className="panel-cream p-7">
      <div className="eyebrow mb-2">{label}</div>
      <div className="font-display text-4xl font-extrabold">{value}</div>
      <p className="mt-3 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
