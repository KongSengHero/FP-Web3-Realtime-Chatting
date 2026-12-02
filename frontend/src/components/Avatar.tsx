import type { User } from "@/lib/schemas";

// Profile picture, or a circle with the first letter. Decorative: the username is always shown next to it.
export function Avatar({ user, className = "size-9 text-sm" }: { user: User; className?: string }) {
    const base = `shrink-0 rounded-full border-2 border-zinc-300 ${className}`;
    if (user.avatar_path) return <img src={`/uploads/${user.avatar_path}`} alt="" className={`${base} object-cover`} />;
    return (
        <div aria-hidden="true" className={`${base} flex items-center justify-center bg-zinc-100 font-semibold uppercase text-zinc-600`}>
            {user.username.charAt(0)}
        </div>
    );
}
