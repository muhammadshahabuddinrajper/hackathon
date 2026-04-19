import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHero } from "@/components/PageHero";
import { getSession, getCurrentUser, getConversations, sendMessage, getMessages, getUsers, type User, type Conversation, type Message } from "@/lib/store";

export const Route = createFileRoute("/messages")({
  head: () => ({
    meta: [
      { title: "Messages — HelpHub AI" },
      { name: "description", content: "Direct messaging gives helpers and requesters a clear follow-up path once a match happens." },
    ],
  }),
  component: MessagesPage,
});

function MessagesPage() {
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [toId, setToId] = useState("");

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

        const userConversations = await getConversations();
        setConversations(userConversations);

        if (userConversations.length > 0) {
          setSelectedConversation(userConversations[0]);
          setMessages(userConversations[0].lastMessage ? await getMessages(userConversations[0].user._id) : []);
        }

        const usersList = await getUsers();
        setAllUsers(usersList.filter(u => u._id !== currentUser._id));
        if (usersList.length > 0) setToId(usersList[0]._id);
      } catch (err) {
        window.location.href = '/onboarding';
      }
    };

    checkAuth();
  }, []);

  const selectConversation = async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setIsLoading(true);
    try {
      const msgs = await getMessages(conversation.user._id);
      setMessages(msgs);
    } catch (err) {
      setError("Failed to load messages");
    } finally {
      setIsLoading(false);
    }
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;

    const recipientId = selectedConversation ? selectedConversation.user._id : toId;
    if (!recipientId) return;

    setIsLoading(true);
    setError("");

    try {
      const newMessage = await sendMessage(recipientId, body.trim());
      setMessages([...messages, newMessage]);
      setBody("");
      
      // Refresh conversations list to update last message
      const userConversations = await getConversations();
      setConversations(userConversations);
    } catch (err: any) {
      setError(err.message || "Failed to send message");
    } finally {
      setIsLoading(false);
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <PageHero
        eyebrow="Interaction / Messaging"
        title={<>Keep support moving through direct communication.</>}
        description="Direct messaging gives helpers and requesters a clear follow-up path once a match happens."
      />

      <section className="grid lg:grid-cols-[350px_1fr] gap-6">
        <div className="panel-cream p-6 h-fit">
          <h2 className="text-xl font-extrabold mb-4">Conversations</h2>
          {conversations.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No conversations yet.</p>
          ) : (
            <ul className="space-y-2">
              {conversations.map((conv) => (
                <li key={conv.user._id}>
                  <button
                    onClick={() => selectConversation(conv)}
                    className={`w-full text-left p-3 rounded-xl transition-colors ${
                      selectedConversation?.user._id === conv.user._id
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <div className="font-bold text-sm">{conv.user.name}</div>
                    <div className="text-xs opacity-80 truncate">{conv.lastMessage?.body}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-6">
          <div className="panel-cream p-8 min-h-[400px] flex flex-col">
            <div className="eyebrow mb-3">
              {selectedConversation ? `Chat with ${selectedConversation.user.name}` : "Messages"}
            </div>
            
            <div className="flex-1 space-y-4 mb-6">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground italic">
                  Select a conversation or start a new one.
                </div>
              ) : (
                messages.map((m) => {
                  const isMe = m.fromId._id === user._id;
                  return (
                    <div key={m._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl p-4 ${
                        isMe ? "bg-primary text-primary-foreground" : "bg-muted"
                      }`}>
                        <div className="text-xs mb-1 opacity-70">
                          {isMe ? "You" : m.fromId.name} • {m.time}
                        </div>
                        <p className="text-sm">{m.body}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={send} className="mt-auto space-y-4 pt-6 border-t border-border/50">
              {!selectedConversation && (
                <label className="block">
                  <span className="block text-sm font-medium mb-1.5">New conversation with:</span>
                  <select 
                    value={toId} 
                    onChange={(e) => setToId(e.target.value)} 
                    className="input"
                  >
                    {allUsers.map((u) => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                  </select>
                </label>
              )}
              
              <div className="flex gap-2">
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="input min-h-[44px] py-2 flex-1"
                  placeholder="Type your message..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      send(e as any);
                    }
                  }}
                />
                <button 
                  disabled={isLoading || !body.trim() || (!selectedConversation && !toId)}
                  className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50"
                >
                  Send
                </button>
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
            </form>
          </div>
        </div>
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
