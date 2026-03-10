// components/partner/ConversationsTab.tsx
import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, Search, Phone, Video, MoreHorizontal, Circle } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Message {
    message_id: string | number;
    sender_name: string;
    sender_avatar?: string | null;
    content: string;
    timestamp: string;
    is_mine: boolean;
    attachment?: { name: string; url: string } | null;
}

export interface Conversation {
    conversation_id: string | number;
    contact_name: string;
    contact_avatar?: string | null;
    contact_role?: string;
    last_message: string;
    last_message_time: string;
    unread_count?: number;
    is_online?: boolean;
    messages: Message[];
}

interface ConversationsTabProps {
    conversations?: Conversation[];
    partnerId: number;
    currentUserName?: string;
    currentUserAvatar?: string | null;
}

// ── Avatar helper ─────────────────────────────────────────────────────────────

function Avatar({
    src,
    name,
    size = "md",
    online,
}: {
    src?: string | null;
    name: string;
    size?: "sm" | "md" | "lg";
    online?: boolean;
}) {
    const sizeClass = size === "sm" ? "h-8 w-8 text-[10px]" : size === "lg" ? "h-12 w-12 text-sm" : "h-9 w-9 text-xs";
    return (
        <div className="relative flex-shrink-0">
            {src ? (
                <img src={src} alt={name} className={`${sizeClass} rounded-full object-cover`} />
            ) : (
                <div className={`${sizeClass} rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white font-semibold flex-shrink-0`}>
                    {name.charAt(0).toUpperCase()}
                </div>
            )}
            {online !== undefined && (
                <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${online ? "bg-green-400" : "bg-gray-300"}`} />
            )}
        </div>
    );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyConversations() {
    return (
        <div className="flex items-center justify-center h-full min-h-[400px]">
            <div className="flex flex-col items-center gap-3">
                <div className="rounded-lg border-2 border-dashed border-gray-200 px-16 py-10 flex flex-col items-center gap-3">
                    {/* Bell icon matching the screenshot */}
                    <div className="relative flex items-center justify-center">
                        <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                            <svg viewBox="0 0 24 24" className="h-6 w-6 text-gray-500" fill="currentColor">
                                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
                            </svg>
                        </div>
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-gray-400 flex items-center justify-center">
                            <Circle className="h-2 w-2 text-white fill-white" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-400">No Conversations Found</p>
                </div>
            </div>
        </div>
    );
}

// ── Conversation list item ─────────────────────────────────────────────────────

function ConversationItem({
    conversation,
    isActive,
    onClick,
}: {
    conversation: Conversation;
    isActive: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${isActive ? "bg-indigo-50 border-r-2 border-indigo-500" : ""}`}
        >
            <Avatar src={conversation.contact_avatar} name={conversation.contact_name} online={conversation.is_online} />
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm truncate ${isActive ? "font-semibold text-indigo-700" : "font-medium text-gray-900"}`}>
                        {conversation.contact_name}
                    </span>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap flex-shrink-0">
                        {conversation.last_message_time}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-gray-500 truncate">{conversation.last_message}</p>
                    {!!conversation.unread_count && (
                        <span className="flex-shrink-0 h-4 w-4 rounded-full bg-indigo-500 text-white text-[10px] flex items-center justify-center font-medium">
                            {conversation.unread_count}
                        </span>
                    )}
                </div>
            </div>
        </button>
    );
}

// ── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
    return (
        <div className={`flex items-end gap-2 ${message.is_mine ? "flex-row-reverse" : "flex-row"}`}>
            {!message.is_mine && (
                <Avatar src={message.sender_avatar} name={message.sender_name} size="sm" />
            )}
            <div className={`max-w-[65%] ${message.is_mine ? "items-end" : "items-start"} flex flex-col gap-1`}>
                {!message.is_mine && (
                    <span className="text-[10px] text-gray-500 px-1">{message.sender_name}</span>
                )}
                <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${message.is_mine
                        ? "bg-indigo-500 text-white rounded-br-sm"
                        : "bg-gray-100 text-gray-800 rounded-bl-sm"
                    }`}>
                    {message.content}
                    {message.attachment && (
                        <a
                            href={message.attachment.url}
                            className={`mt-1 flex items-center gap-1 text-xs underline ${message.is_mine ? "text-indigo-100" : "text-indigo-600"}`}
                        >
                            <Paperclip className="h-3 w-3" />
                            {message.attachment.name}
                        </a>
                    )}
                </div>
                <span className="text-[10px] text-gray-400 px-1">{message.timestamp}</span>
            </div>
        </div>
    );
}

// ── Chat panel ────────────────────────────────────────────────────────────────

function ChatPanel({
    conversation,
    onSend,
}: {
    conversation: Conversation;
    onSend: (text: string) => void;
}) {
    const [input, setInput] = useState("");
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [conversation.messages]);

    const handleSend = () => {
        const text = input.trim();
        if (!text) return;
        onSend(text);
        setInput("");
    };

    return (
        <div className="flex flex-col h-full">
            {/* Chat header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <Avatar src={conversation.contact_avatar} name={conversation.contact_name} online={conversation.is_online} />
                    <div>
                        <p className="text-sm font-semibold text-gray-900">{conversation.contact_name}</p>
                        {conversation.contact_role && (
                            <p className="text-xs text-gray-400">{conversation.contact_role}</p>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                    <button type="button" className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"><Phone className="h-4 w-4" /></button>
                    <button type="button" className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"><Video className="h-4 w-4" /></button>
                    <button type="button" className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"><MoreHorizontal className="h-4 w-4" /></button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {conversation.messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-sm text-gray-400">
                        No messages yet. Start the conversation!
                    </div>
                ) : (
                    conversation.messages.map((msg) => (
                        <MessageBubble key={msg.message_id} message={msg} />
                    ))
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-gray-100">
                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
                    <button type="button" className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0">
                        <Paperclip className="h-4 w-4" />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 outline-none"
                    />
                    <button
                        type="button"
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="flex-shrink-0 h-7 w-7 rounded-full bg-indigo-500 flex items-center justify-center text-white disabled:opacity-40 hover:bg-indigo-600 transition-colors"
                    >
                        <Send className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ConversationsTab({
    conversations = [],
    partnerId,
    currentUserName = "Me",
    currentUserAvatar,
}: ConversationsTabProps) {
    const [activeId, setActiveId] = useState<string | number | null>(
        conversations[0]?.conversation_id ?? null
    );
    const [localConversations, setLocalConversations] = useState<Conversation[]>(conversations);
    const [search, setSearch] = useState("");

    const activeConversation = localConversations.find((c) => c.conversation_id === activeId) ?? null;

    const filtered = localConversations.filter((c) =>
        c.contact_name.toLowerCase().includes(search.toLowerCase())
    );

    const handleSend = (text: string) => {
        if (!activeId) return;
        const newMessage: Message = {
            message_id: Date.now(),
            sender_name: currentUserName,
            sender_avatar: currentUserAvatar,
            content: text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            is_mine: true,
        };
        setLocalConversations((prev) =>
            prev.map((c) =>
                c.conversation_id === activeId
                    ? { ...c, messages: [...c.messages, newMessage], last_message: text, last_message_time: newMessage.timestamp }
                    : c
            )
        );
    };

    if (conversations.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white min-h-[480px]">
                <EmptyConversations />
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden" style={{ height: "600px" }}>
            <div className="flex h-full">
                {/* Sidebar */}
                <div className="w-72 flex-shrink-0 border-r border-gray-100 flex flex-col">
                    {/* Search */}
                    <div className="px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5">
                            <Search className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search conversations..."
                                className="flex-1 bg-transparent text-xs text-gray-700 placeholder:text-gray-400 outline-none"
                            />
                        </div>
                    </div>

                    {/* List */}
                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                        {filtered.length === 0 ? (
                            <p className="text-center text-xs text-gray-400 py-8">No conversations found</p>
                        ) : (
                            filtered.map((conv) => (
                                <ConversationItem
                                    key={conv.conversation_id}
                                    conversation={conv}
                                    isActive={conv.conversation_id === activeId}
                                    onClick={() => setActiveId(conv.conversation_id)}
                                />
                            ))
                        )}
                    </div>
                </div>

                {/* Chat area */}
                <div className="flex-1 min-w-0">
                    {activeConversation ? (
                        <ChatPanel conversation={activeConversation} onSend={handleSend} />
                    ) : (
                        <div className="flex items-center justify-center h-full text-sm text-gray-400">
                            Select a conversation to start chatting
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}