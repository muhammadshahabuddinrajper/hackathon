import { Link } from "@tanstack/react-router";
import type { HelpRequest } from "@/lib/store";

function urgencyClass(u: HelpRequest["urgency"]) {
  if (u === "High") return "chip chip-danger";
  if (u === "Medium") return "chip chip-warning";
  return "chip chip-success";
}

export function RequestCard({ request }: { request: HelpRequest }) {
  return (
    <article className="panel-cream p-6 flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <span className="chip">{request.category}</span>
        <span className={urgencyClass(request.urgency)}>{request.urgency}</span>
        <span className={request.status === "Solved" ? "chip chip-success" : "chip"}>
          {request.status}
        </span>
      </div>

      <h3 className="text-xl font-bold leading-tight">{request.title}</h3>
      <p className="text-sm text-muted-foreground line-clamp-3">{request.description}</p>

      {request.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {request.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2 flex items-end justify-between gap-4">
        <div>
          <div className="font-semibold">{request.authorId.name}</div>
          <div className="text-xs text-muted-foreground">
            {request.location} • {request.helpersInterested} helper
            {request.helpersInterested === 1 ? "" : "s"} interested
          </div>
        </div>
        <Link
          to="/requests/$requestId"
          params={{ requestId: request._id }}
          className="px-4 py-2 rounded-full bg-background border border-border text-sm font-medium hover:bg-muted transition"
        >
          Open details
        </Link>
      </div>
    </article>
  );
}
