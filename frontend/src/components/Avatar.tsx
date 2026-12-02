// Circle with the user's first letter. Decorative: the username is always shown next to it.
export function Avatar({ username, className = "size-9 text-sm" }: { username: string; className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-full border-2 border-zinc-300 bg-zinc-100 font-semibold uppercase text-zinc-600 ${className}`}
        >
            {username.charAt(0)}
        </div>
    );
}
