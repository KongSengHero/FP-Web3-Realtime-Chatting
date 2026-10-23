import { Search, Plus, Users, MessageSquare, Share2, Shield, SlidersHorizontal, Pin, Activity, Send, Smile, Paperclip, Hash, Globe, Sparkles, MoreVertical } from "lucide-react"; 





interface RoomData { 
    id: string; 
    title: string; 
    description: string; 
    category: string; 
    coverUrl: string; 
    hostName: string; 
    hostAvatar: string; 
    activeMembersCount: number; 
    tags: string[]; 
    isGlobal?: boolean; 
    isActive?: boolean; 
}

interface ChatMessage { 
    id: string; 
    senderName: string; 
    senderAvatar: string; 
    senderRole: string; 
    content: string; 
    timestamp: string; 
    isHost?: boolean; 
}

const CATEGORIES: string[] = [ 
    "All Lobbies", 
    "General", 
    "Dev & Architecture", 
    "Gaming", 
    "Design", 
    "Study" 
]

const GLOBAL_LOBBY: RoomData = { 
    id: "global-lobby", 
    title: "The Global Plaza • Main Chat", 
    description: "The universal public lounge for everyone. Meet developers, share ideas, and talk in realtime.", 
    category: "General", 
    coverUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop", 
    hostName: "System", 
    hostAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop", 
    activeMembersCount: 1420, 
    tags: ["Global", "Community", "Realtime"], 
    isGlobal: true 
}

const ACTIVE_LOBBY: RoomData = { 
    id: "active-lobby", 
    title: "Fullstack Web3 & Realtime Architecture", 
    description: "Scaling WebSockets, Supabase PostgreSQL, state sync, and distributed backend chatting architecture.", 
    category: "Dev & Architecture", 
    coverUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop", 
    hostName: "ZeroByte", 
    hostAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop", 
    activeMembersCount: 48, 
    tags: ["WebSockets", "Supabase", "React"], 
    isActive: true 
}

const PUBLIC_LOBBIES: RoomData[] = [ 
    { 
        id: "room-1", 
        title: "Midnight Arcade & Valorant Scrims", 
        description: "Looking for teammates, custom lobbies, strategy discussions, and competitive gaming talk.", 
        category: "Gaming", 
        coverUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800&auto=format&fit=crop", 
        hostName: "Valkyrie", 
        hostAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop", 
        activeMembersCount: 89, 
        tags: ["Gaming", "Valorant", "Scrims"] 
    }, 
    { 
        id: "room-2", 
        title: "Coffee & Code: Morning Productivity", 
        description: "Quiet focus room with pomodoro check-ins, study discussions, and dev tips.", 
        category: "Study", 
        coverUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=800&auto=format&fit=crop", 
        hostName: "KuroNeko", 
        hostAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop", 
        activeMembersCount: 34, 
        tags: ["Focus", "Study", "Productivity"] 
    }, 
    { 
        id: "room-3", 
        title: "UI/UX & Frontend Design Critique", 
        description: "Share your wireframes, website aesthetics, CSS tricks, and design systems for feedback.", 
        category: "Design", 
        coverUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800&auto=format&fit=crop", 
        hostName: "Aether_99", 
        hostAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop", 
        activeMembersCount: 62, 
        tags: ["Design", "UIUX", "Tailwind"] 
    } 
]

const SAMPLE_MESSAGES: ChatMessage[] = [ 
    { 
        id: "msg-1", 
        senderName: "ZeroByte", 
        senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop", 
        senderRole: "Host", 
        content: "Welcome everyone! We are talking about low-latency state sync and how Supabase PostgreSQL pairs with persistent Socket.io servers.", 
        timestamp: "10:42 AM", 
        isHost: true 
    }, 
    { 
        id: "msg-2", 
        senderName: "Aether_99", 
        senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop", 
        senderRole: "Member", 
        content: "That makes sense. Keeping PostgreSQL as the ACID source of truth while pushing real-time events via Socket.io minimizes lag completely.", 
        timestamp: "10:43 AM" 
    }, 
    { 
        id: "msg-3", 
        senderName: "Valkyrie", 
        senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop", 
        senderRole: "Member", 
        content: "Are we also doing message reactions and typing indicators in the active lobby channel?", 
        timestamp: "10:44 AM" 
    }, 
    { 
        id: "msg-4", 
        senderName: "ZeroByte", 
        senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop", 
        senderRole: "Host", 
        content: "Yes! Ephemeral typing indicators broadcast through socket rooms directly, so no DB writes needed for those.", 
        timestamp: "10:45 AM", 
        isHost: true 
    } 
]

const ONLINE_MEMBERS = [ 
    { 
        id: "mem-1", 
        name: "ZeroByte", 
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop", 
        role: "Host", 
        status: "active" 
    }, 
    { 
        id: "mem-2", 
        name: "Aether_99", 
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop", 
        role: "Member", 
        status: "active" 
    }, 
    { 
        id: "mem-3", 
        name: "Valkyrie", 
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop", 
        role: "Member", 
        status: "active" 
    }, 
    { 
        id: "mem-4", 
        name: "KuroNeko", 
        avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop", 
        role: "Member", 
        status: "idle" 
    } 
]

export default function Home() { 
    const currentRoom = ACTIVE_LOBBY; 
    
    return ( 
        <div className="size-full util-ROW overflow-hidden bg-slate-950/70 backdrop-blur-2xl">
            <div className="w-96 shrink-0 h-full util-COL border-r border-white/10 bg-black/40 backdrop-blur-3xl relative overflow-hidden">
                <div className="p-4 pb-2 util-COL gap-3">
                    <div className="util-ROW items-center justify-between">
                        <div className="util-ROW items-center gap-2">
                            <div className="size-8 rounded-md bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                <MessageSquare className="size-4" />
                            </div>
                            <div className="util-COL">
                                <span className="font-extrabold text-sm tracking-wide text-white SHIMMER_TEXT">CHAT LOBBIES</span>
                                <span className="text-xxs text-zinc-400">Realtime Messaging Hub</span>
                            </div>
                        </div>
                        <div className="util-ROW items-center gap-1.5">
                            <button className="px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white util-ROW items-center gap-1 btn-hover-small">
                                <Plus className="size-3.5" />
                                <span>Create</span>
                            </button>
                            <button className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white btn-hover-small">
                                <SlidersHorizontal className="size-3.5" />
                            </button>
                        </div>
                    </div>
                    
                    <div className="relative util-ROW items-center">
                        <Search className="absolute left-3 size-3.5 text-zinc-400 pointer-events-none" />
                        <input 
                            type="text" 
                            placeholder="Search lobbies, channels, topics..." 
                            className="w-full bg-black/50 border border-white/10 rounded-md pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50" 
                        />
                    </div>
                    
                    <div className="util-ROW gap-1.5 overflow-x-auto scrollbar-none py-1">
                        {CATEGORIES.map((cat, idx) => ( 
                            <button 
                                key={cat} 
                                className={`px-3 py-1 rounded-full text-xxs font-semibold shrink-0 cursor-pointer btn-hover-small ${ 
                                    idx === 0 
                                        ? "bg-white text-black" 
                                        : "bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300" 
                                }`} 
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
                
                <div className="flex-1 util-COL gap-3 overflow-y-auto px-4 pb-4 scrollbar-none">
                    <div className="util-ROW items-center justify-between pt-1">
                        <div className="util-ROW items-center gap-1.5 text-xxs uppercase tracking-widest text-emerald-400 font-bold">
                            <span className="size-1.5 rounded-full bg-emerald-400" />
                            <span>Active Lobby</span>
                        </div>
                        <span className="text-xxs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                            In Room
                        </span>
                    </div>
                    <RoomCard room={ACTIVE_LOBBY} isActive />
                    
                    <div className="util-ROW items-center justify-between pt-2">
                        <div className="util-ROW items-center gap-1.5 text-xxs uppercase tracking-widest text-cyan-400 font-bold">
                            <Globe className="size-3 text-cyan-400" />
                            <span>Global Lobby</span>
                        </div>
                        <span className="text-xxs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold">
                            Official
                        </span>
                    </div>
                    <RoomCard room={GLOBAL_LOBBY} />
                    
                    <div className="util-ROW items-center justify-between pt-2">
                        <div className="util-ROW items-center gap-1.5 text-xxs uppercase tracking-widest text-zinc-400 font-bold">
                            <Hash className="size-3 text-zinc-400" />
                            <span>Public Lobbies</span>
                        </div>
                        <span className="text-xxs text-zinc-500 hover:text-zinc-300 cursor-pointer">
                            View All
                        </span>
                    </div>
                    {PUBLIC_LOBBIES.map(room => ( 
                        <RoomCard key={room.id} room={room} />
                    ))}
                </div>
                
                <div className="p-3 bg-black/70 border-t border-white/10 util-ROW items-center justify-between">
                    <div className="util-ROW items-center gap-2.5">
                        <div className="relative">
                            <img 
                                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop" 
                                className="size-8 rounded-md object-cover border border-white/20" 
                            />
                            <span className="size-2 rounded-full bg-emerald-400 absolute -bottom-0.5 -right-0.5 ring-2 ring-black" />
                        </div>
                        <div className="util-COL">
                            <span className="text-xs font-bold text-white">ZenHero</span>
                            <span className="text-xxs text-emerald-400 util-ROW items-center gap-1">
                                <Activity className="size-2.5" />
                                <span>Online • Connected</span>
                            </span>
                        </div>
                    </div>
                    <div className="util-ROW items-center gap-1 text-zinc-400">
                        <button className="p-1.5 rounded-md hover:bg-white/10 hover:text-white btn-hover-small">
                            <SlidersHorizontal className="size-3.5" />
                        </button>
                    </div>
                </div>
            </div>
            
            <div className="flex-1 h-full util-COL overflow-hidden bg-slate-950/40 relative">
                <div className="w-full border-b border-white/10 bg-black/50 p-4 util-ROW items-center justify-between">
                    <div className="util-ROW items-center gap-3">
                        <div className="size-10 rounded-md bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                            <Hash className="size-5" />
                        </div>
                        <div className="util-COL">
                            <div className="util-ROW items-center gap-2">
                                <h1 className="text-base font-extrabold text-white">{currentRoom.title}</h1>
                                <span className="text-xxs px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-zinc-300 font-medium">
                                    {currentRoom.category}
                                </span>
                            </div>
                            <span className="text-xxs text-zinc-400">{currentRoom.description}</span>
                        </div>
                    </div>
                    <div className="util-ROW items-center gap-2">
                        <div className="util-ROW items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-zinc-300 text-xs font-medium">
                            <Users className="size-3.5 text-emerald-400" />
                            <span>{currentRoom.activeMembersCount} Online</span>
                        </div>
                        <button className="p-2 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white btn-hover-small">
                            <Share2 className="size-3.5" />
                        </button>
                        <button className="p-2 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white btn-hover-small">
                            <MoreVertical className="size-3.5" />
                        </button>
                    </div>
                </div>
                
                <div className="px-6 py-2 bg-emerald-500/10 border-b border-emerald-500/20 util-ROW items-center justify-between">
                    <div className="util-ROW items-center gap-2 text-xxs text-emerald-300">
                        <Pin className="size-3 text-emerald-400" />
                        <span className="font-bold uppercase tracking-wider">Pinned:</span>
                        <span>Welcome to the Realtime Web3 chat room! Please maintain respectful discussions.</span>
                    </div>
                    <div className="util-ROW gap-1">
                        {currentRoom.tags.map(tag => ( 
                            <span key={tag} className="text-xxs px-2 py-0.5 rounded bg-black/40 border border-emerald-500/30 text-emerald-300">
                                #{tag}
                            </span>
                        ))}
                    </div>
                </div>
                
                <div className="flex-1 util-ROW overflow-hidden">
                    <div className="flex-1 h-full util-COL justify-between overflow-hidden">
                        <div className="flex-1 overflow-y-auto p-6 util-COL gap-4 scrollbar-none">
                            {SAMPLE_MESSAGES.map(msg => ( 
                                <div key={msg.id} className="util-ROW items-start gap-3">
                                    <img 
                                        src={msg.senderAvatar} 
                                        className="size-8 rounded-md object-cover border border-white/15 shrink-0 mt-0.5" 
                                    />
                                    <div className="util-COL gap-1 max-w-xl">
                                        <div className="util-ROW items-center gap-2">
                                            <span className="text-xs font-bold text-white">{msg.senderName}</span>
                                            {msg.isHost && ( 
                                                <span className="text-xxs px-1.5 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-purple-300 font-bold">
                                                    Host
                                                </span>
                                            )}
                                            <span className="text-xxs text-zinc-500">{msg.timestamp}</span>
                                        </div>
                                        <div className="p-3 rounded-md bg-white/5 border border-white/10 text-xs text-zinc-200 leading-relaxed">
                                            {msg.content}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <Actions />
                    </div>
                    
                    <RoomMembers />
                </div>
            </div>
        </div>
    )
}

function RoomCard({ room, isActive = false }: { room: RoomData; isActive?: boolean }) { 
    return ( 
        <div 
            className={`w-full h-40 rounded-md overflow-hidden relative shrink-0 z-10 border ${ 
                isActive 
                    ? "border-2 border-emerald-400/40" 
                    : "border-2 border-white/10" 
            }`}
        >
            {(room.id === 'global-lobby' || room.id === 'active-lobby') && <div className="SHINY_ELEMENT" />}
            <div className="size-full util-ABSOLUTE bg-linear-150 from-black to-transparent -z-10" />
            <img src={room.coverUrl} className="img-Full util-ABSOLUTE -z-20 brightness-40" />
            
            <div className="size-full p-3 util-COL gap-2 justify-between">
                <div className="util-COL">
                    <div className="util-ROW items-center justify-between mb-2">
                        <span className="text-xxs px-2 py-0.5 rounded-md bg-white/10 border border-white/15 font-medium">
                            {room.category}
                        </span>
                        <div className="util-ICON-TEXT-2 text-xxs text-white/90 bg-black/50 px-2 py-0.5 rounded-md border border-white/10">
                            <Users className="size-2.5 text-emerald-400" />
                            <span>{room.activeMembersCount}</span>
                        </div>
                    </div>
                    
                    <h3 className="text-xs font-bold w-4/5 text-white line-clamp-1">
                        {room.title}
                    </h3>
                    <p className="text-xxs italic w-3/5 text-zinc-400 line-clamp-2 leading-relaxed">
                        {room.description}
                    </p>
                </div>
                
                <div className="util-ROW items-end justify-between pt-2 border-t border-white/10">
                    <div className="util-ROW items-center gap-1.5 truncate">
                        <img 
                            src={room.hostAvatar} 
                            className="size-6 rounded-full object-cover border border-white/20" 
                        />
                        <span className="text-xxs truncate w-3/5">
                            {room.hostName}
                        </span>
                    </div>
                    
                    <div className="util-ROW items-end gap-1">
                        {room.tags.slice(0, 3).map(tag => ( 
                            <span key={tag} className="text-xxs40 uppercase tracking-widest px-1 py-0.5 rounded-xs bg-white/5 text-white/50">
                                {tag}
                            </span>
                        ))}
                        <button 
                            className={`ml-1 px-4 py-1 uppercase rounded-xs text-xxs 
                                ${isActive ? "bg-teal-400/80" : room.id === 'global-lobby' ? "bg-cyan-400/80" : "bg-emerald-400/80"}
                                ${!isActive && "btn-hover-small"}
                            `} 
                        >
                            {isActive ? "" : "Join"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function Actions() { 
    return ( 
        <div className="p-4 bg-black/50 border-t border-white/10 util-COL gap-2">
            <div className="util-ROW items-center gap-2 bg-black/60 border border-white/10 rounded-md px-3 py-2">
                <button className="p-1 rounded-md text-zinc-400 hover:text-white btn-hover-small">
                    <Paperclip className="size-4" />
                </button>
                <input 
                    type="text" 
                    placeholder="Type your message in #Fullstack Web3 & Realtime Architecture..." 
                    className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none" 
                />
                <button className="p-1 rounded-md text-zinc-400 hover:text-white btn-hover-small">
                    <Smile className="size-4" />
                </button>
                <button className="px-3 py-1.5 rounded-md bg-emerald-400 text-black text-xs util-ROW items-center gap-1.5 btn-hover-small">
                    <Send className="size-3.5" />
                    <span>Send</span>
                </button>
            </div>
        </div>
    )
}

function RoomMembers() { 
    return ( 
        <div className="w-64 h-full border-l border-white/10 bg-black/30 util-COL p-4 gap-4 overflow-y-auto scrollbar-none">
            <div className="util-ROW items-center justify-between">
                <div className="util-ROW items-center gap-1.5 text-xxs uppercase tracking-widest text-zinc-400 font-bold">
                    <Sparkles className="size-3 text-emerald-400" />
                    <span>Room Members ({ONLINE_MEMBERS.length})</span>
                </div>
            </div>
            
            <div className="util-COL gap-2">
                {ONLINE_MEMBERS.map(member => ( 
                    <div 
                        key={member.id} 
                        className="util-ROW items-center justify-between p-2 rounded-md bg-white/5 border border-white/5" 
                    >
                        <div className="util-ROW items-center gap-2">
                            <div className="relative">
                                <img 
                                    src={member.avatar} 
                                    className="size-7 rounded-md object-cover border border-white/15" 
                                />
                                <span 
                                    className={`size-1.5 rounded-full absolute -bottom-0.5 -right-0.5 ${ 
                                        member.status === "active" ? "bg-emerald-400" : "bg-amber-400" 
                                    }`} 
                                />
                            </div>
                            <div className="util-COL">
                                <span className="text-xs font-semibold text-white truncate max-w-28">
                                    {member.name}
                                </span>
                                <span className="text-xxs text-zinc-400">
                                    {member.role}
                                </span>
                            </div>
                        </div>
                        {member.role === "Host" && <Shield className="size-3 text-purple-400" />}
                    </div>
                ))}
            </div>
        </div>
    )
}
