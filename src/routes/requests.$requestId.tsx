import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { getSession, getCurrentUser, getRequestById, getLeaderboard, expressInterest, sendMessage, type User, type HelpRequest } from "@/lib/store";

export const Route = createFileRoute("/requests/$requestId")({
  head: () => ({
    meta: [
      { title: "Request detail — HelpHub AI" },
      { name: "description", content: "Open a community help request, see the AI summary, helpers ready to support, and take action." },
    ],
  }),
  loader: ({ params }) => {
    if (typeof window === "undefined") return { id: params.requestId };
    return { id: params.requestId };
  },
  component: RequestDetailPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-6 py-20 text-center">
      <h1 className="text-3xl font-extrabold">Request not found</h1>
      <p className="text-muted-foreground mt-2">It may have been removed.</p>
      <Link to="/explore" className="inline-block mt-6 px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-medium">Back to feed</Link>
    </div>
  ),
});

function urgencyClass(u: HelpRequest["urgency"]) {
  if (u === "High") return "chip chip-danger";
  if (u === "Medium") return "chip chip-warning";
  return "chip chip-success";
}

function RequestDetailPage() {
  const { id } = Route.useLoaderData();
  const [user, setUser] = useState<User | null>(null);
  const [request, setRequest] = useState<HelpRequest | null>(null);
  const [helpers, setHelpers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [messageBody, setMessageBody] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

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

        const req = await getRequestById(id);
        setRequest(req);

        const leaderboard = await getLeaderboard();
        setHelpers(leaderboard.slice(0, 5)); // Show top 5 helpers
      } catch (err) {
        // Request not found or error
      }
    };

    checkAuth();
  }, [id]);

  async function handleSendMessage() {
    if (!request || !messageBody.trim()) return;

    setIsLoading(true);
    setError("");

    try {
      // 1. Send the actual message
      await sendMessage(request.authorId._id, messageBody.trim());
      
      // 2. Still express interest to increment count (per backend logic)
      await expressInterest(request._id);
      
      setIsSuccess(true);
      setMessageBody("");
      
      // Update local request data
      const updatedRequest = await getRequestById(id);
      setRequest(updatedRequest);
    } catch (err: any) {
      setError(err.message || "Failed to send message");
    } finally {
      setIsLoading(false);
    }
  }

  if (!user || !request) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <section className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          <div className="panel-cream p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="chip">{request.category}</span>
              <span className={urgencyClass(request.urgency)}>{request.urgency}</span>
              <span className={request.status === "Solved" ? "chip chip-success" : "chip"}>
                {request.status}
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-tight mb-4">{request.title}</h1>
            <p className="text-lg text-muted-foreground mb-6">{request.description}</p>

            {request.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {request.tags.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 mb-8">
              <Avatar initials={request.authorId.initials} hue={request.authorId.avatarHue || 0} size={48} />
              <div>
                <div className="font-semibold">{request.authorId.name}</div>
                <div className="text-sm text-muted-foreground">
                  {request.authorId.location} • {request.helpersInterested} helper{request.helpersInterested === 1 ? "" : "s"} interested
                </div>
              </div>
            </div>

            {isSuccess ? (
              <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20 text-center space-y-3">
                <div className="text-xl font-bold">Message Sent!</div>
                <p className="text-muted-foreground">Your request to help has been sent to {request.authorId.name}.</p>
                <Link to="/messages" className="inline-block px-6 py-2 rounded-full bg-primary text-primary-foreground font-medium">Go to Messages</Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="eyebrow">Send a message to help</div>
                <textarea
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder={`Hi ${request.authorId.name.split(' ')[0]}, I'd like to help you with this...`}
                  className="w-full min-h-32 p-4 rounded-2xl bg-background border border-border focus:ring-2 focus:ring-primary/20 outline-none transition"
                />
                
                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleSendMessage}
                  disabled={isLoading || !messageBody.trim()}
                  className="w-full py-3.5 rounded-full bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:opacity-90 transition disabled:opacity-50"
                >
                  {isLoading ? "Sending..." : "Send help message"}
                </button>
              </div>
            )}
          </div>

          <div className="panel-cream p-8">
            <div className="eyebrow mb-3">AI insights</div>
            <h2 className="text-2xl font-extrabold mb-4">Smart recommendations</h2>
            <p className="text-muted-foreground">
              This {request.category.toLowerCase()} request with {request.urgency.toLowerCase()} urgency would benefit from
              helpers with relevant expertise. Consider reaching out if you have experience in {request.tags.slice(0, 2).join(" or ")}.
            </p>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="panel-cream p-6">
            <div className="eyebrow mb-3">Top helpers</div>
            <h3 className="text-xl font-extrabold mb-4">Ready to help</h3>
            <ul className="space-y-3">
              {helpers.map((helper) => (
                <li key={helper._id} className="flex items-center gap-3">
                  <Avatar initials={helper.initials} hue={helper.avatarHue || 0} size={32} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{helper.name}</div>
                    <div className="text-xs text-muted-foreground">{helper.trust}% trust</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel-cream p-6">
            <div className="eyebrow mb-3">Community stats</div>
            <h3 className="text-xl font-extrabold mb-4">Activity overview</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Posted</dt>
                <dd className="font-semibold">{new Date(request.createdAt).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Helpers interested</dt>
                <dd className="font-semibold">{request.helpersInterested}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-semibold">{request.status}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </section>
    </div>
  );
}
