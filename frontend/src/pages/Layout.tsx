import { Link, Outlet, useLocation } from "react-router-dom";
import { LogOut, MessageCircle } from "lucide-react";
import { ui } from "@/components/ui";
import { useAuthStore } from "@/features/auth/store";

const LINKS = [
    { to: "/", label: "Chat" },
    { to: "/friends", label: "Friends" },
    { to: "/profile", label: "Profile" },
];

// "Chat" is also active on /rooms/:id.
const isActive = (to: string, path: string) => (to === "/" ? path === "/" || path.startsWith("/rooms/") : path === to);

export default function Layout() {
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);
    const { pathname } = useLocation();

    return (
        <div className="flex h-full flex-col">
            <header className="flex h-14 shrink-0 items-center gap-6 border-b border-zinc-200 bg-white px-4">
                <div className="flex items-center gap-2 font-semibold">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-zinc-900 text-white">
                        <MessageCircle className="size-4" />
                    </div>
                    <span className="hidden sm:inline">Realtime Chatting</span>
                </div>
                <nav className="flex gap-1">
                    {LINKS.map((l) => (
                        <Link
                            key={l.to}
                            to={l.to}
                            aria-current={isActive(l.to, pathname) ? "page" : undefined}
                            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                                isActive(l.to, pathname) ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:text-zinc-900"
                            }`}
                        >
                            {l.label}
                        </Link>
                    ))}
                </nav>
                <div className="ml-auto flex items-center gap-2">
                    <span className="hidden text-sm text-zinc-500 sm:inline">{user?.username}</span>
                    <button onClick={() => void logout()} className={ui.btnGhost}>
                        <LogOut className="size-4" /> <span className="hidden sm:inline">Log out</span>
                    </button>
                </div>
            </header>
            <main className="min-h-0 flex-1">
                <Outlet />
            </main>
        </div>
    );
}
