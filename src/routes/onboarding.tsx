import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero } from "@/components/PageHero";
import { register, login, type Role } from "@/lib/store";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Onboarding — HelpHub AI" },
      { name: "description", content: "Join the HelpHub AI support network and start helping or getting help from the community." },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<Role>("Both");
  const [location, setLocation] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (isLogin) {
        // Login
        await login({ email, password });
        navigate({ to: "/dashboard" });
      } else {
        // Register
        if (password !== confirmPassword) {
          setError("Passwords do not match");
          setIsLoading(false);
          return;
        }

        if (!name || !email || !password || !location) {
          setError("Please fill in all required fields");
          setIsLoading(false);
          return;
        }

        await register({
          name,
          email,
          password,
          role,
          location
        });
        navigate({ to: "/dashboard" });
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-2 gap-6">
      <PageHero
        eyebrow="Community access"
        title={<>Enter the support network.</>}
        description="Join the HelpHub AI community to get help with your projects or offer your skills to help others. Connect with like-minded developers and grow together."
      >
        <ul className="space-y-3 text-ink-foreground/75 text-sm list-disc pl-5">
          <li>Role-based community for Need Help, Can Help, or Both</li>
          <li>Real-time messaging and notifications</li>
          <li>Trust-based reputation system</li>
          <li>AI-powered matching and insights</li>
        </ul>
      </PageHero>

      <form onSubmit={handleSubmit} className="panel-cream p-10 md:p-12 flex flex-col">
        <div className="flex gap-4 mb-6">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              isLogin
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              !isLogin
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="eyebrow mb-4">
          {isLogin ? "Welcome back" : "Join the community"}
        </div>
        <h2 className="text-3xl md:text-4xl font-extrabold leading-tight mb-6">
          {isLogin ? "Sign in to your account" : "Create your account"}
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {!isLogin && (
            <Field label="Full Name" required>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                type="text"
                placeholder="Enter your full name"
                required
              />
            </Field>
          )}

          <Field label="Email" required>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              type="email"
              placeholder="Enter your email"
              required
            />
          </Field>

          <Field label="Password" required>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              type="password"
              placeholder="Enter your password"
              required
            />
          </Field>

          {!isLogin && (
            <>
              <Field label="Confirm Password" required>
                <input
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input"
                  type="password"
                  placeholder="Confirm your password"
                  required
                />
              </Field>

              <Field label="Location" required>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="input"
                  type="text"
                  placeholder="e.g., Karachi, Pakistan"
                  required
                />
              </Field>

              <Field label="Role">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="input"
                >
                  <option value="Both">Both (Help & Get Help)</option>
                  <option value="Need Help">Need Help</option>
                  <option value="Can Help">Can Help</option>
                </select>
              </Field>
            </>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-full bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {isLoading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
          </button>
        </div>
      </form>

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

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-2">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}
