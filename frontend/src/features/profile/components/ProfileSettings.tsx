import { useState, type FormEvent } from "react";
import { ui } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { FormError } from "@/components/Feedback";
import { PasswordInput } from "@/components/PasswordInput";
import { errorText } from "@/lib/api";
import { toUploadImage } from "@/lib/image";
import type { Account } from "@/lib/schemas";
import { toast } from "@/lib/toast";
import { changePassword, changeUsername, setAvatar } from "../api";

type Props = { user: Account; onUserChanged: (user: Account) => void };

export function ProfileSettings({ user, onUserChanged }: Props) {
    return (
        <div className="flex flex-col gap-6">
            <AvatarSection user={user} onUserChanged={onUserChanged} />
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

function AvatarSection({ user, onUserChanged }: Props) {
    const { busy, error, run } = useSubmit();

    function save(image: File | null) {
        void run(async () => {
            const res = await setAvatar(image && (await toUploadImage(image)));
            onUserChanged(res.user);
            return res.message;
        });
    }

    return (
        <section className={`${ui.card} flex flex-col gap-3 p-5`}>
            <div className="flex items-center gap-4">
                <Avatar user={user} className="size-16 text-xl" />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold">{user.username}</p>
                    <p className={ui.muted}>Member since {new Date(user.created_at).toLocaleDateString()}</p>
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                <label className={`${ui.btnSecondary} cursor-pointer focus-within:ring-4 focus-within:ring-zinc-900/10 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50`}>
                    {busy ? "Saving..." : user.avatar_path ? "Change picture" : "Upload picture"}
                    <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        disabled={busy}
                        onChange={(e) => {
                            const file = e.currentTarget.files?.[0];
                            e.currentTarget.value = ""; // allow picking the same file again
                            if (file) save(file);
                        }}
                    />
                </label>
                {user.avatar_path && (
                    <button type="button" className={ui.btnSecondary} disabled={busy} onClick={() => save(null)}>
                        Remove
                    </button>
                )}
            </div>
            <FormError message={error} />
        </section>
    );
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
                <PasswordInput name="current" required autoComplete="current-password" />
            </label>
            <label className={ui.label}>
                New password
                <PasswordInput name="next" required minLength={8} maxLength={72} autoComplete="new-password" />
                <span className="text-xs font-normal text-zinc-500">At least 8 characters.</span>
            </label>
            <FormError message={error} />
            <button disabled={busy} className={`${ui.btnPrimary} self-start`}>
                {busy ? "Saving..." : "Change password"}
            </button>
        </form>
    );
}
