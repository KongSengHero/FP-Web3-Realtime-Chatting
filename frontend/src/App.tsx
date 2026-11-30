import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/Feedback";
import { socket } from "@/lib/socket";
import { useAuthStore } from "@/features/auth/store";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import Layout from "./pages/Layout";

const ChatPage = lazy(() => import("./pages/ChatPage"));
const FriendsPage = lazy(() => import("./pages/FriendsPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

function Loading() {
    return <p className="p-8 text-center text-sm text-zinc-400">Loading...</p>;
}

export default function App() {
    const status = useAuthStore((s) => s.status);
    const init = useAuthStore((s) => s.init);

    useEffect(() => {
        void init();
    }, [init]);

    // The socket uses the session cookie, so connect only while logged in.
    useEffect(() => {
        if (status === "authed") socket.connect();
        else socket.disconnect();
    }, [status]);

    return (
        <>
            {status === "loading" ? (
                <Loading />
            ) : status === "guest" ? (
                <AuthScreen />
            ) : (
                <Suspense fallback={<Loading />}>
                    <Routes>
                        <Route element={<Layout />}>
                            <Route path="/" element={<ChatPage />} />
                            <Route path="/rooms/:roomId" element={<ChatPage />} />
                            <Route path="/friends" element={<FriendsPage />} />
                            <Route path="/profile" element={<ProfilePage />} />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Route>
                    </Routes>
                </Suspense>
            )}
            <Toaster />
        </>
    );
}
