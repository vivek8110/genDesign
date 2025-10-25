"use client";
import { ArrowUpIcon } from "lucide-react";
import { useChat, UseChatHelpers } from '@ai-sdk/react';
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { H4, P } from "../ui/typography";
import { Attachment, ChatMessage } from "../../types/chat";
import useSWR, { useSWRConfig } from 'swr';
import { useEffect, useState, useRef } from "react";
import { useDataStream } from "./AIChat/data-stream-provider";
import { DefaultChatTransport, type LanguageModelUsage } from 'ai';
import { unstable_serialize } from 'swr/infinite';
import { generateUUID, fetchWithErrorHandlers, fetcher } from "@/lib/chat";
import { Session } from "@supabase/auth-js";
import { getChatHistoryPaginationKey } from './AIChat/sidebar-history';
import { ChatSDKError } from "@/lib/errors";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import { useArtifactSelector } from "@/app/hooks/use-artifact";
import { useAutoResume } from "@/hooks/use-auto-resume";
import { ChatHeader } from "./chat-header";
import { Messages } from "./AIChat/messages";
import { MultimodalInput } from "./AIChat/multimodal-input";
import { Artifact } from "./AIChat/artifact";


export default function ChatPanel({
    id,
    initialMessages,
    initialChatModel,
    initialAgentId,
    isReadonly,
    session,
    autoResume,
    initialLastContext,
}: {
    id: string;
    initialMessages: ChatMessage[];
    initialChatModel: string;
    initialAgentId: string;
    isReadonly: boolean;
    session: Session;
    autoResume: boolean;
    initialLastContext?: LanguageModelUsage;
}) {

    const { mutate } = useSWRConfig();
    const { setDataStream } = useDataStream();

    const [input, setInput] = useState<string>('');
    const [usage, setUsage] = useState<LanguageModelUsage | undefined>(
        initialLastContext,
    );
    const hasInitialMessageSentRef = useRef(false);
    const lastChatIdRef = useRef(id);

    // Reset flag when switching to a different chat
    useEffect(() => {
        if (lastChatIdRef.current !== id) {
            hasInitialMessageSentRef.current = false;
            lastChatIdRef.current = id;
        }
    }, [id]);

    const {
        messages,
        setMessages,
        sendMessage,
        status,
        stop,
        regenerate,
        resumeStream,
    } = useChat<ChatMessage>({
        id,
        messages: initialMessages,
        experimental_throttle: 100,
        generateId: generateUUID,
        transport: new DefaultChatTransport({
            api: '/api/chat',
            fetch: fetchWithErrorHandlers,
            prepareSendMessagesRequest({ messages, id, body }) {
                return {
                    body: {
                        id,
                        message: messages.at(-1),
                        selectedChatModel: initialChatModel,
                        selectedAgentId: initialAgentId,
                        selectedVisibilityType: 'private',
                        ...body,
                    },
                };
            },
            prepareReconnectToStreamRequest({ id }) {
                return {
                    api: `/api/chat/${id}/stream`,
                };
            },
        }),
        onData: (dataPart) => {
            setDataStream((ds) => (ds ? [...ds, dataPart] : []));
            if (dataPart.type === 'data-usage') {
                setUsage(dataPart.data);
            }
        },
        onFinish: () => {
            mutate(unstable_serialize(getChatHistoryPaginationKey));
        },
        onError: (error) => {
            if (error instanceof ChatSDKError) {
                toast.error(error.message);
            }
        },
    });
        console.log("🚀 ~ ChatPanel ~ messages:", messages)



    useEffect(() => {
        const storedQuery = localStorage.getItem('newChatQuery');
        if (storedQuery && sendMessage && !hasInitialMessageSentRef.current) {
            const queryExists = initialMessages.some(msg =>
                msg.role === 'user' &&
                msg.parts?.some(part => part.type === 'text' && part.text === storedQuery)
            );

            if (!queryExists) {
                sendMessage({
                    role: 'user' as const,
                    parts: [{ type: 'text', text: storedQuery }],
                });
                hasInitialMessageSentRef.current = true;
            }

            // Clear the stored query after using it
            localStorage.removeItem('newChatQuery');
            window.history.replaceState({}, '', `/chat/${id}`);
        }
    }, [id, sendMessage, initialMessages]);

    const [attachments, setAttachments] = useState<Array<Attachment>>([]);
    const isArtifactVisible = useArtifactSelector((state) => state.isVisible);

    useAutoResume({
        autoResume,
        initialMessages,
        resumeStream: resumeStream as UseChatHelpers<ChatMessage>['resumeStream'],
        setMessages,
    });

    return (
        <>
            <div className="overscroll-behavior-contain relative flex h-full min-w-0 touch-pan-y flex-col bg-background">
                <ChatHeader
                    chatId={id}
                    selectedVisibilityType={'private'}
                    isReadonly={isReadonly}
                    session={session}
                />

                {/* Main Content Area */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Chat Messages */}
                    <div className="flex-1 flex flex-col min-w-0">
                        <Messages
                            chatId={id}
                            status={status}
                            messages={messages}
                            setMessages={setMessages}
                            regenerate={regenerate}
                            isReadonly={isReadonly}
                            isArtifactVisible={isArtifactVisible}
                            selectedModelId={initialChatModel}
                            votes={[]}
                        />

                        <div className="sticky bottom-0 z-1 mx-auto flex w-full max-w-4xl gap-2 border-t-0 bg-background">
                            {!isReadonly && (
                                <MultimodalInput
                                    chatId={id}
                                    input={input}
                                    setInput={setInput}
                                    status={status}
                                    stop={stop}
                                    attachments={attachments}
                                    setAttachments={setAttachments}
                                    messages={messages}
                                    setMessages={setMessages}
                                    sendMessage={sendMessage}
                                    selectedVisibilityType={'private'}
                                    selectedModelId={initialChatModel}
                                    selectedAgentId={initialAgentId}
                                    usage={usage}
                                />
                            )}
                        </div>
                    </div>

                    
                </div>
            </div>

            <Artifact
                votes={[]}
                chatId={id}
                input={input}
                setInput={setInput}
                status={status}
                stop={stop}
                attachments={attachments}
                setAttachments={setAttachments}
                sendMessage={sendMessage}
                messages={messages}
                setMessages={setMessages}
                regenerate={regenerate}
                isReadonly={isReadonly}
                selectedVisibilityType={'private'}
                selectedModelId={initialChatModel}
                selectedAgentId={initialAgentId}
            />
        </>
    );
}
