import { useState, type FormEvent } from "react";
import { ui } from "@/components/ui";
import { FormError } from "@/components/Feedback";
import { errorText } from "@/lib/api";
import type { Account } from "@/lib/schemas";
import { toast } from "@/lib/toast";
import { changePassword, changeUsername } from "../api";

type Props = { user: Account; onUserChanged: (user: Account) => void };

export function ProfileSettings({ user, onUserChanged }: Props) {
    return (
        <div className="flex flex-col gap-6">
            <section className={`${ui.card} flex items-center gap-4 p-5`}>
                <div className="flex size-14 items-center justify-center rounded-full bg-zinc-900 text-xl font-semibold uppercase text-white">
                    {user.username.charAt(0)}
                </div>
                <div>
                    <p className="text-base font-semibold">{user.username}</p>
                    <p className={ui.muted}>Member since {new Date(user.created_at).toLocaleDateString()}</p>
                </div>
            </section>
            <UsernameForm user={user} onUserChanged={onUserChanged} />
            <PasswordForm />
        </div>
    );
}

// Shared submit flow: busy state, error message, success toast.
function useSubmit() {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    async function run(action: () => Promise<string>) {
        setBusy(true);
        setError(null);
        try {
            toast(await action());
            return true;
        } catch (err) {
            setError(errorText(err));
            return false;
        } finally {
            setBusy(false);
        }
    }
    return { busy, error, run };
}

function UsernameForm({ user, onUserChanged }: Props) {
    const { busy, error, run } = useSubmit();

    function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const username = String(new FormData(e.currentTarget).get("username") ?? "");
        void run(async () => {
            const res = await changeUsername(username);
            onUserChanged(res.user);
            return res.message;
        });
    }

    return (
        <form onSubmit={onSubmit} className={`${ui.card} flex flex-col gap-4 p-5`}>
            <h2 className="text-sm font-semibold">Username</h2>
            <label className={ui.label}>
                New username
                <input name="username" required defaultValue={user.username} autoComplete="username" className={ui.input} />
                <span className="text-xs font-normal text-zinc-500">3-24 letters, numbers or _</span>
            </label>
            <FormError message={error} />
            <button disabled={busy} className={`${ui.btnPrimary} self-start`}>
                {busy ? "Saving..." : "Save username"}
            </button>
        </form>
    );
}

function PasswordForm() {
    const { busy, error, run } = useSubmit();

    function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const formEl = e.currentTarget;
        const form = new FormData(formEl);
        void run(async () => (await changePassword(String(form.get("current") ?? ""), String(form.get("next") ?? ""))).message).then(
            (ok) => ok && formEl.reset(),
        );
    }

    return (
        <form onSubmit={onSubmit} className={`${ui.card} flex flex-col gap-4 p-5`}>
            <h2 className="text-sm font-semibold">Password</h2>
            <label className={ui.label}>
                Current password
                <input name="current" type="password" required autoComplete="current-password" className={ui.input} />
            </label>
            <label className={ui.label}>
                New password
                <input name="next" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={ui.input} />
                <span className="text-xs font-normal text-zinc-500">At least 8 characters.</span>
            </label>
            <FormError message={error} />
            <button disabled={busy} className={`${ui.btnPrimary} self-start`}>
                {busy ? "Saving..." : "Change password"}
            </button>
        </form>
    );
}
