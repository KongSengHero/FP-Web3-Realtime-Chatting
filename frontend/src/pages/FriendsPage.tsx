import { useAuthStore } from "@/features/auth/store";
import { FriendsPanel } from "@/features/friends/components/FriendsPanel";

export default function FriendsPage() {
    const userId = useAuthStore((s) => s.user!.id); // only rendered when logged in
    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto max-w-2xl p-6">
                <h1 className="mb-6 text-xl font-semibold">Friends</h1>
                <FriendsPanel currentUserId={userId} />
            </div>
        </div>
    );
}
