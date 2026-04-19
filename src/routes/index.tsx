import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHero } from "@/components/PageHero";
import { RequestCard } from "@/components/RequestCard";
import { getRequests, type HelpRequest } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HelpHub AI — Find help faster. Become help that matters." },
      { name: "description", content: "Community-powered support network with AI-assisted matching for students, mentors, and builders." },
      { property: "og:title", content: "HelpHub AI — Find help faster" },
      { property: "og:description", content: "Ask for help, offer help, track impact." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  useEffect(() => {
    const loadRequests = async () => {
      try {
        const result = await getRequests();
        setRequests(result.data);
      } catch (err) {
        console.error('Failed to load requests:', err);
        setRequests([]);
      }
    };
    loadRequests();
  }, []);

  const featured = requests.slice(0, 3);
  const totalRequests = requests.length;
  const solvedCount = requests.filter((r) => r.status === "Solved").length;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-16">
      {/* Hero split */}
      <section className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <div className="panel-cream p-10 md:p-12 flex flex-col">
          <div className="eyebrow mb-5">SMIT Grand Coding Night 2026</div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05]">
            Find help faster.<br />Become help that matters.
          </h1>
          <p className="mt-6 max-w-xl text-muted-foreground text-base md:text-lg">
            HelpHub AI is a community-powered support network for students, mentors, creators, and builders. Ask for help, offer help, track impact, and let AI surface smarter matches across the platform.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/onboarding" className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition">
              Open product demo
            </Link>
            <Link to="/create" className="px-6 py-3 rounded-full bg-background border border-border font-medium hover:bg-muted transition">
              Post a request
            </Link>
          </div>

          <div className="mt-10 grid sm:grid-cols-3 gap-4">
            <Stat label="Members" value="384+" desc="Students, mentors, and helpers in the loop." />
            <Stat label="Requests" value={`${Math.max(72, totalRequests)}+`} desc="Support posts shared across learning journeys." />
            <Stat label="Solved" value={`${Math.max(69, solvedCount)}+`} desc="Problems resolved through fast community action." />
          </div>
        </div>

        <div className="panel-ink p-8 md:p-10 relative overflow-hidden">
          <div className="absolute right-8 top-8 h-16 w-16 rounded-full bg-warning/80 blur-[1px]" />
          <div className="eyebrow-ink mb-5">Live product feel</div>
          <h2 className="text-3xl md:text-4xl font-extrabold leading-tight text-ink-foreground">
            More than a form. More like an ecosystem.
          </h2>
          <p className="mt-4 text-ink-foreground/70 text-sm">
            A polished multi-page experience inspired by product platforms, with AI summaries, trust scores, contribution signals, notifications, and leaderboard momentum built directly in HTML, CSS, JavaScript, and LocalStorage.
          </p>

          <div className="mt-6 space-y-3">
            <InkCard title="AI request intelligence" body="Auto-categorization, urgency detection, tags, rewrite suggestions, and trend snapshots." />
            <InkCard title="Community trust graph" body="Badges, helper rankings, trust score boosts, and visible contribution history." />
            <InkCard title="100%" body="Top trust score currently active across the sample mentor network." />
          </div>
        </div>
      </section>

      {/* Core flow */}
      <section>
        <div className="eyebrow mb-3">Core flow</div>
        <div className="flex items-end justify-between flex-wrap gap-4">
          <h2 className="text-3xl md:text-4xl font-extrabold">From struggling alone to solving together</h2>
          <Link to="/onboarding" className="px-5 py-2.5 rounded-full bg-background border border-border text-sm font-medium hover:bg-muted transition">
            Try onboarding AI
          </Link>
        </div>

        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <FlowCard title="Ask for help clearly" body="Create structured requests with category, urgency, AI suggestions, and tags that attract the right people." />
          <FlowCard title="Discover the right people" body="Use the explore feed, helper lists, notifications, and messaging to move quickly once a match happens." />
          <FlowCard title="Track real contribution" body="Trust scores, badges, solved requests, and rankings help the community recognize meaningful support." />
        </div>
      </section>

      {/* Featured requests */}
      <section>
        <div className="eyebrow mb-3">Featured requests</div>
        <div className="flex items-end justify-between flex-wrap gap-4">
          <h2 className="text-3xl md:text-4xl font-extrabold">Community problems currently in motion</h2>
          <Link to="/explore" className="px-5 py-2.5 rounded-full bg-background border border-border text-sm font-medium hover:bg-muted transition">
            View full feed
          </Link>
        </div>
        <div className="mt-8 grid md:grid-cols-3 gap-5">
          {featured.map((request) => (
            <RequestCard key={request._id} request={request} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, desc }: { label: string; value: string; desc: string }) {
  return (
    <div className="panel-cream p-5 border border-border/60">
      <div className="eyebrow text-[0.65rem]">{label}</div>
      <div className="font-display text-3xl font-extrabold mt-2">{value}</div>
      <p className="mt-2 text-xs text-muted-foreground">{desc}</p>
    </div>
  );
}

function InkCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
      <div className="font-bold text-ink-foreground">{title}</div>
      <p className="text-sm text-ink-foreground/65 mt-1.5">{body}</p>
    </div>
  );
}

function FlowCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="panel-cream p-6">
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-sm text-muted-foreground mt-2">{body}</p>
    </div>
  );
}

// silence unused import warning if PageHero not used here
void PageHero;
