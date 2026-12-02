import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/Feedback";
import { socket } from "@/lib/socket";
import { useAuthStore } from "@/features/auth/store";
import { RoomBrowser } from "@/features/rooms/components/RoomBrowser";
import { RoomDetail } from "@/features/rooms/components/RoomDetail";
import { ChatBox } from "@/features/chat/components/ChatBox";

export default function ChatPage() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const userId = useAuthStore((s) => s.user!.id); // only rendered when logged in
    const [listVersion, setListVersion] = useState(0); // bump to reload the room list
    const refreshList = () => setListVersion((v) => v + 1);

    // Someone else created, edited or deleted a room: reload the list.
    useEffect(() => {
        const onChange = () => setListVersion((v) => v + 1);
        socket.on("rooms:changed", onChange);
        return () => {
            socket.off("rooms:changed", onChange);
        };
    }, []);

    return (
        <div className="grid h-full md:grid-cols-[340px_1fr]">
            {/* On phones show either the list or the open room. */}
            <aside className={`${roomId ? "hidden md:block" : "block"} min-h-0 border-r border-zinc-200 bg-white`}>
                <RoomBrowser
                    selectedId={roomId}
                    refreshKey={listVersion}
                    onCreated={(room) => {
                        refreshList();
                        navigate(`/rooms/${room.id}`);
                    }}
                />
            </aside>
            <section className={`${roomId ? "block" : "hidden md:block"} min-h-0 bg-white md:bg-zinc-50`}>
                {roomId ? (
                    <RoomDetail
                        key={roomId}
                        roomId={roomId}
                        currentUserId={userId}
                        onChanged={refreshList}
                        onDeleted={() => {
                            refreshList();
                            navigate("/");
                        }}
                    >
                        {(room) => <ChatBox roomId={room.id} isOpen={room.status === "open"} currentUserId={userId} />}
                    </RoomDetail>
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <div className="flex flex-col items-center text-zinc-400">
                            <MessageCircle className="mb-2 size-8" />
                            <EmptyState title="Pick a room to start chatting">Or create a new one.</EmptyState>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
