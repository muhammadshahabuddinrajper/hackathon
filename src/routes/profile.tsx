import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { getSession, getCurrentUser, updateUserDetails, type User } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — HelpHub AI" },
      { name: "description", content: "Your HelpHub AI public profile, skills, badges, trust score, and contribution history." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");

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
        setName(currentUser.name);
        setLocation(currentUser.location);
        setSkills(currentUser.skills.join(", "));
        setInterests(currentUser.interests.join(", "));
      } catch (err) {
        window.location.href = '/onboarding';
      }
    };

    checkAuth();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user) return;

    setIsLoading(true);

    try {
      const updatedUser = await updateUserDetails({
        name,
        location,
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        interests: interests.split(",").map((i) => i.trim()).filter(Boolean),
      });

      setUser(updatedUser);
      setSuccess("Profile updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <section className="panel-ink p-10 md:p-12 flex items-center gap-6">
        <Avatar initials={user.name.split(' ').map(n => n[0]).join('')} hue={user.avatarHue || 0} size={80} />
        <div>
          <div className="eyebrow-ink mb-2">Profile</div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-ink-foreground">{user.name}</h1>
          <div className="text-ink-foreground/70 mt-2">{user.role} • {user.location}</div>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="panel-cream p-8">
          <div className="eyebrow mb-3">Public profile</div>
          <h2 className="text-3xl font-extrabold mb-6">Skills and reputation</h2>

          <Row k="Trust score" v={`${user.trustScore}%`} />
          <div className="border-t border-border my-3" />
          <Row k="Contributions" v={user.contributions.toString()} />
          <div className="border-t border-border my-3" />
          <Row k="Skills" v={user.skills.join(", ")} />
          <div className="border-t border-border my-3" />
          <Row k="Interests" v={user.interests.join(", ")} />
        </div>

        <form onSubmit={save} className="panel-cream p-8">
          <div className="eyebrow mb-3">Edit profile</div>
          <h2 className="text-3xl font-extrabold mb-6">Update your information</h2>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
              {success}
            </div>
          )}

          <div className="space-y-4">
            <Field label="Name">
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
            </Field>
            <Field label="Location">
              <input value={location} onChange={(e) => setLocation(e.target.value)} className="input" />
            </Field>
            <Field label="Skills">
              <input value={skills} onChange={(e) => setSkills(e.target.value)} className="input" placeholder="JavaScript, React, Node.js" />
            </Field>
            <Field label="Interests">
              <input value={interests} onChange={(e) => setInterests(e.target.value)} className="input" placeholder="Web Development, AI, Open Source" />
            </Field>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-full bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:opacity-90 transition disabled:opacity-50 mt-6"
          >
            {isLoading ? "Saving..." : "Save changes"}
          </button>
        </form>
      </section>

      <style>{`
        .input {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          background: var(--background);
          border: 1px solid var(--border);
          font-size: 0.95rem;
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
