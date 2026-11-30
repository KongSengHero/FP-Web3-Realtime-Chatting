import { useState, type FormEvent, type ReactNode } from "react";
import { Check, Search, UserMinus, UserPlus, X } from "lucide-react";
import { ui } from "@/components/ui";
import { EmptyState, FormError } from "@/components/Feedback";
import { errorText, useLoad } from "@/lib/api";
import type { User } from "@/lib/schemas";
import { toast } from "@/lib/toast";
import { acceptRequest, listFriendships, removeFriendship, searchUsers, sendRequest, type Friendship } from "../api";

export function FriendsPanel({ currentUserId }: { currentUserId: string }) {
    const { data: friendships, error, reload } = useLoad(listFriendships, "friends");

    // Run an action, show its message, refresh the lists.
    async function act(action: () => Promise<{ message: string }>) {
        try {
            toast((await action()).message);
            reload();
        } catch (err) {
            toast(errorText(err), "error");
        }
    }

    const other = (f: Friendship) => (f.requester_id === currentUserId ? f.addressee : f.requester);
    const all = friendships ?? [];
    const friends = all.filter((f) => f.status === "accepted");
    const incoming = all.filter((f) => f.status === "pending" && f.addressee_id === currentUserId);
    const outgoing = all.filter((f) => f.status === "pending" && f.requester_id === currentUserId);

    return (
        <div className="flex flex-col gap-6">
            <UserSearch knownIds={new Set(all.map((f) => other(f).id))} onAdd={(u) => act(() => sendRequest(u.id))} />

            {error ? <FormError message={errorText(error)} /> : null}

            {incoming.length > 0 && (
                <Section title={`Requests (${incoming.length})`}>
                    {incoming.map((f) => (
                        <UserRow key={f.id} user={other(f)} note="Wants to be friends">
                            <button onClick={() => void act(() => acceptRequest(f.id))} className={ui.btnPrimary}>
                                <Check className="size-4" /> Accept
                            </button>
                            <button onClick={() => void act(() => removeFriendship(f.id))} className={ui.btnSecondary} aria-label="Decline">
                                <X className="size-4" />
                            </button>
                        </UserRow>
                    ))}
                </Section>
            )}

            <Section title={`Friends (${friends.length})`}>
                {!friendships && !error ? (
                    <EmptyState title="Loading..." />
                ) : friends.length === 0 ? (
                    <EmptyState title="No friends yet">Search for people above.</EmptyState>
                ) : (
                    friends.map((f) => (
                        <UserRow key={f.id} user={other(f)} note={`Friends since ${new Date(f.created_at).toLocaleDateString()}`}>
                            <button
                                onClick={() => confirm(`Remove ${other(f).username} from your friends?`) && void act(() => removeFriendship(f.id))}
                                className={ui.btnGhost}
                                aria-label={`Remove ${other(f).username}`}
                            >
                                <UserMinus className="size-4" />
                            </button>
                        </UserRow>
                    ))
                )}
            </Section>

            {outgoing.length > 0 && (
                <Section title={`Sent (${outgoing.length})`}>
                    {outgoing.map((f) => (
                        <UserRow key={f.id} user={other(f)} note="Waiting for reply">
                            <button onClick={() => void act(() => removeFriendship(f.id))} className={ui.btnSecondary}>
                                Cancel
                            </button>
                        </UserRow>
                    ))}
                </Section>
            )}
        </div>
    );
}

function UserSearch({ knownIds, onAdd }: { knownIds: Set<string>; onAdd: (user: User) => Promise<void> }) {
    const [results, setResults] = useState<User[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        try {
            setResults(await searchUsers(String(new FormData(e.currentTarget).get("q") ?? "")));
        } catch (err) {
            setError(errorText(err));
            setResults(null);
        }
    }

    return (
        <Section title="Find people">
            <form onSubmit={onSubmit} className="flex gap-2 p-4">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                    <input name="q" type="search" required minLength={2} maxLength={24} placeholder="Username" aria-label="Search users" className={`${ui.input} pl-9`} />
                </div>
                <button className={ui.btnSecondary}>Search</button>
            </form>
            {error && (
                <div className="px-4 pb-4">
                    <FormError message={error} />
                </div>
            )}
            {results?.length === 0 && <EmptyState title="No users found" />}
            {results?.map((user) => (
                <UserRow key={user.id} user={user}>
                    {knownIds.has(user.id) ? (
                        <span className="text-xs text-zinc-400">Already added</span>
                    ) : (
                        <button onClick={() => void onAdd(user)} className={ui.btnSecondary}>
                            <UserPlus className="size-4" /> Add
                        </button>
                    )}
                </UserRow>
            ))}
        </Section>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className={ui.card}>
            <h2 className="border-b border-zinc-200 px-5 py-3 text-sm font-semibold">{title}</h2>
            <div className="divide-y divide-zinc-100">{children}</div>
        </section>
    );
}

function UserRow({ user, note, children }: { user: User; note?: string; children: ReactNode }) {
    return (
        <div className="flex items-center gap-3 px-5 py-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-sm font-semibold uppercase text-zinc-600">
                {user.username.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{user.username}</p>
                {note && <p className="text-xs text-zinc-500">{note}</p>}
            </div>
            <div className="flex items-center gap-2">{children}</div>
        </div>
    );
}
