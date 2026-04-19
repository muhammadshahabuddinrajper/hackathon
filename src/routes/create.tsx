import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { PageHero } from "@/components/PageHero";
import { createRequest, getSession, getCurrentUser, type User } from "@/lib/store";

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Create Request — HelpHub AI" },
      { name: "description", content: "Turn a rough problem into a clear help request with built-in AI suggestions." },
    ],
  }),
  component: CreatePage,
});

const CATEGORIES = ["Web Development", "Design", "Career", "Data", "Mobile", "Community"];

function CreatePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [urgency, setUrgency] = useState<"Low" | "Medium" | "High">("Medium");
  const [location, setLocation] = useState("");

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
        setLocation(currentUser.location); // Pre-fill location
      } catch (err) {
        window.location.href = '/onboarding';
      }
    };

    checkAuth();
  }, []);

  const ai = analyze(title, description);

  function applyAI() {
    if (ai.category) setCategory(ai.category);
    if (ai.urgency) setUrgency(ai.urgency);
    if (ai.tags.length) setTags(ai.tags.join(", "));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please enter a title for your request");
      return;
    }

    if (!description.trim()) {
      setError("Please provide a description of what you need help with");
      return;
    }

    if (!location.trim()) {
      setError("Please specify your location");
      return;
    }

    setIsLoading(true);

    try {
      await createRequest({
        title: title.trim(),
        description: description.trim(),
        category,
        urgency,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        location: location.trim()
      });

      navigate({ to: "/dashboard" });
    } catch (err: any) {
      setError(err.message || "Failed to create request");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <PageHero
        eyebrow="Create request"
        title={<>Turn a rough problem into a clear help request.</>}
        description="Use built-in AI suggestions for category, urgency, tags, and a stronger description rewrite."
      />

      <section className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <form onSubmit={submit} className="panel-cream p-8 md:p-10 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <Field label="Title">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" />
          </Field>
          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input min-h-32"
              placeholder="Explain the challenge, your current progress, deadline, and what kind of help would be useful."
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Tags">
              <input value={tags} onChange={(e) => setTags(e.target.value)} className="input" />
            </Field>
            <Field label="Category">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Urgency">
            <select value={urgency} onChange={(e) => setUrgency(e.target.value as "Low" | "Medium" | "High")} className="input max-w-xs">
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
          </Field>
          <Field label="Location">
            <input value={location} onChange={(e) => setLocation(e.target.value)} className="input" />
          </Field>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={applyAI} className="px-5 py-2.5 rounded-full bg-background border border-border font-medium hover:bg-muted transition">
              Apply AI suggestions
            </button>
            <button type="submit" disabled={isLoading} className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50">
              {isLoading ? "Publishing..." : "Publish request"}
            </button>
          </div>
        </form>

        <aside className="panel-cream p-8 md:p-10">
          <div className="eyebrow mb-3">AI assistant</div>
          <h3 className="text-3xl font-extrabold leading-tight">Smart request guidance</h3>
          <dl className="mt-6 space-y-4 text-sm">
            <Row k="Suggested category" v={ai.category ?? "—"} />
            <Row k="Detected urgency" v={ai.urgency ?? "—"} />
            <Row k="Suggested tags" v={ai.tags.length ? ai.tags.join(", ") : "Add more detail for smarter tags"} />
            <div className="pt-2 border-t border-border">
              <div className="text-muted-foreground">Rewrite suggestion</div>
              <div className="font-semibold mt-1">{ai.rewrite}</div>
            </div>
          </dl>
        </aside>
      </section>

      <style>{`
        .input {
          width: 100%; padding: 0.75rem 1rem; border-radius: 0.75rem;
          background: var(--background); border: 1px solid var(--border);
          font-size: 0.95rem; color: var(--foreground); font-family: inherit;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1.5">{label}</span>
      {children}
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-semibold text-right">{v}</dd>
    </div>
  );
}

function analyze(title: string, desc: string) {
  const text = `${title} ${desc}`.toLowerCase();
  const tags: string[] = [];
  let category: string | null = null;
  let urgency: "Low" | "Medium" | "High" | null = null;

  if (/react|javascript|js|html|css|tailwind|next/.test(text)) {
    category = "Web Development";
    if (/javascript|js/.test(text)) tags.push("JavaScript");
    if (/react/.test(text)) tags.push("React");
    if (/html|css/.test(text)) tags.push("HTML/CSS");
  } else if (/figma|design|poster|ui|ux/.test(text)) {
    category = "Design";
    if (/figma/.test(text)) tags.push("Figma");
    if (/poster|review/.test(text)) tags.push("Design Review");
  } else if (/interview|career|cv|resume|internship/.test(text)) {
    category = "Career";
    tags.push("Career");
    if (/interview/.test(text)) tags.push("Interview Prep");
  } else if (/python|data|ml|machine/.test(text)) {
    category = "Data";
    tags.push("Python");
  } else {
    category = "Community";
  }

  if (/urgent|tonight|today|tomorrow|deadline|asap|before/.test(text)) urgency = "High";
  else if (/this week|soon|review/.test(text)) urgency = "Medium";
  else urgency = "Low";

  const rewrite = desc.trim()
    ? `Polished: "${desc.trim().slice(0, 80)}${desc.length > 80 ? "…" : ""}"`
    : "Start describing the challenge to generate a stronger version.";

  return { category, urgency, tags, rewrite };
}
