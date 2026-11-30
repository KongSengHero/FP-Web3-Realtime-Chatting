// Shared Tailwind class sets, so every screen looks the same.
const btn =
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const ui = {
    btnPrimary: `${btn} bg-zinc-900 text-white hover:bg-zinc-700`,
    btnSecondary: `${btn} border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100`,
    btnDanger: `${btn} border border-red-200 bg-white text-red-600 hover:bg-red-50`,
    btnGhost: `${btn} text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900`,
    input: "w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-4 focus:ring-zinc-900/5",
    label: "flex flex-col gap-1.5 text-sm font-medium text-zinc-700",
    card: "rounded-xl border border-zinc-200 bg-white",
    muted: "text-sm text-zinc-500",
};
