import { useAuthStore } from "@/features/auth/store";
import { ProfileSettings } from "@/features/profile/components/ProfileSettings";
import { MyRooms } from "@/features/rooms/components/MyRooms";

export default function ProfilePage() {
    const user = useAuthStore((s) => s.user!); // only rendered when logged in
    const setUser = useAuthStore((s) => s.setUser);
    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
                <h1 className="text-xl font-semibold">Profile</h1>
                <ProfileSettings user={user} onUserChanged={setUser} />
                <MyRooms />
            </div>
        </div>
    );
}
