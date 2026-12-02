import { useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { ui } from "@/components/ui";
import { FormError } from "@/components/Feedback";
import { PasswordInput } from "@/components/PasswordInput";
import { errorText } from "@/lib/api";
import { toast } from "@/lib/toast";
import { login, register } from "../api";
import { useAuthStore } from "../store";

export function AuthScreen() {
    const setUser = useAuthStore((s) => s.setUser);
    const [mode, setMode] = useState<"login" | "register">("login");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const body = { username: String(form.get("username") ?? ""), password: String(form.get("password") ?? "") };
        // Typo guard only, so the server doesn't need to see it.
        if (mode === "register" && form.get("confirmPassword") !== body.password) return setError("Passwords don't match");
        setBusy(true);
        setError(null);
        try {
            const { user, message } = await (mode === "login" ? login(body) : register(body));
            if (message) toast(message);
            setUser(user);
        } catch (err) {
            setError(errorText(err));
            setBusy(false);
        }
    }

    const isLogin = mode === "login";
    return (
        <main className="flex min-h-full items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <div className="mb-8 flex flex-col items-center gap-3 text-center">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
                        <MessageCircle className="size-5" />
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold">{isLogin ? "Welcome back" : "Create your account"}</h1>
                        <p className={ui.muted}>Realtime Chatting</p>
                    </div>
                </div>

                <form onSubmit={onSubmit} className={`${ui.card} flex flex-col gap-4 p-6`}>
                    <label className={ui.label}>
                        Username
                        <input name="username" required autoComplete="username" className={ui.input} />
                    </label>
                    <label className={ui.label}>
                        Password
                        <PasswordInput name="password" required autoComplete={isLogin ? "current-password" : "new-password"} />
                        {!isLogin && <span className="text-xs font-normal text-zinc-500">At least 8 characters.</span>}
                    </label>
                    {!isLogin && (
                        <label className={ui.label}>
                            Confirm password
                            <PasswordInput name="confirmPassword" required autoComplete="new-password" />
                        </label>
                    )}
                    <FormError message={error} />
                    <button disabled={busy} className={ui.btnPrimary}>
                        {busy ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
                    </button>
                </form>

                <p className="mt-4 text-center text-sm text-zinc-500">
                    {isLogin ? "No account yet?" : "Already have an account?"}{" "}
                    <button
                        onClick={() => {
                            setMode(isLogin ? "register" : "login");
                            setError(null);
                        }}
                        className="font-medium text-zinc-900 underline-offset-4 hover:underline"
                    >
                        {isLogin ? "Sign up" : "Log in"}
                    </button>
                </p>
                {isLogin && <p className="mt-2 text-center text-xs text-zinc-400">Demo account: demo / demo1234</p>}
            </div>
        </main>
    );
}
