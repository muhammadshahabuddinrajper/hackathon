import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageHero } from "@/components/PageHero";
import { RequestCard } from "@/components/RequestCard";
import { getRequests, getSession, type HelpRequest } from "@/lib/store";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore — HelpHub AI" },
      { name: "description", content: "Browse help requests with filterable community context — by category, urgency, skills, and location." },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("all");
  const [urgency, setUrgency] = useState("all");
  const [status, setStatus] = useState("all");
  const [location, setLocation] = useState("");

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setIsLoading(true);

        // Check authentication
        const session = getSession();
        if (!session) {
          window.location.href = '/onboarding';
          return;
        }

        const result = await getRequests();
        setRequests(result.data);
      } catch (err: any) {
        setError(err.message || "Failed to load requests");
        console.error("Explore page error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadRequests();
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(requests.map((r) => r.category))),
    [requests],
  );

  const filtered = requests.filter((r) => {
    if (category !== "all" && r.category !== category) return false;
    if (urgency !== "all" && r.urgency !== urgency) return false;
    if (status !== "all" && r.status !== status) return false;
    if (location.trim() && !r.location.toLowerCase().includes(location.toLowerCase())) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
        <PageHero
          eyebrow="Explore / Feed"
          title={<>Browse help requests with filterable community context.</>}
          description="Filter by category, urgency, skills, and location to surface the best matches."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-48 bg-muted rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-4">Error Loading Requests</h2>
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

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <PageHero
        eyebrow="Explore / Feed"
        title={<>Browse help requests with filterable community context.</>}
        description="Filter by category, urgency, skills, and location to surface the best matches."
      />

      <div className="panel p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={urgency}
            onChange={(e) => setUrgency(e.target.value)}
            className="input"
          >
            <option value="all">All Urgencies</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input"
          >
            <option value="all">All Status</option>
            <option value="Open">Open</option>
            <option value="Solved">Solved</option>
            <option value="Closed">Closed</option>
          </select>

          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by location..."
            className="input"
          />
        </div>

        <div className="text-sm text-muted-foreground mb-4">
          Showing {filtered.length} of {requests.length} requests
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((request) => (
          <RequestCard key={request._id} request={request} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-muted-foreground mb-2">No requests found</h3>
          <p className="text-sm text-muted-foreground">
            Try adjusting your filters or check back later for new requests.
          </p>
        </div>
      )}

      <style>{`
        .input {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 0.5rem;
          background: var(--background);
          border: 1px solid var(--border);
          font-size: 0.875rem;
          color: var(--foreground);
        }
        .input:focus {
          outline: 2px solid var(--ring);
          outline-offset: 1px;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block mb-5">
      <span className="block text-sm font-medium mb-1.5">{label}</span>
      {children}
    </label>
  );
}
