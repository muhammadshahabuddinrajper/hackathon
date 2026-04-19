import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHero } from "@/components/PageHero";
import { getSession, getCurrentUser, getNotifications, markNotificationAsRead, type User, type Notification } from "@/lib/store";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — HelpHub AI" },
      { name: "description", content: "Stay updated on requests, helpers, and trust signals across the HelpHub AI community." },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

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

        const userNotifications = await getNotifications();
        setNotifications(userNotifications);
      } catch (err) {
        window.location.href = '/onboarding';
      }
    };

    checkAuth();
  }, []);

  async function markRead(id: string) {
    setIsLoading(true);
    try {
      await markNotificationAsRead(id);
      const updatedNotifications = await getNotifications();
      setNotifications(updatedNotifications);
    } catch (err) {
      // Handle error silently
    } finally {
      setIsLoading(false);
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <PageHero
        eyebrow="Notifications"
        title={<>Stay updated on requests, helpers, and trust signals.</>}
      />

      <section className="panel-cream p-8 md:p-10">
        <div className="eyebrow mb-3">Live updates</div>
        <h2 className="text-3xl font-extrabold mb-6">Notification feed</h2>

        <ul className="space-y-3">
          {notifications.map((n) => (
            <li key={n._id} className="rounded-2xl border border-border p-5 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold">{n.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{n.kind} • {new Date(n.createdAt).toLocaleString()}</div>
              </div>
              <button
                onClick={() => markRead(n._id)}
                disabled={isLoading}
                className={
                  "px-4 py-2 rounded-full text-sm font-medium border " +
                  (n.read ? "border-border text-muted-foreground" : "border-border bg-background hover:bg-muted")
                }
              >
                {n.read ? "Read" : "Unread"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
