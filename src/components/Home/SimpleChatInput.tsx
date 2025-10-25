"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { generateUUID } from "@/lib/chat"
import { MultimodalInput } from "../chat/AIChat/multimodal-input"
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type LanguageModelUsage } from 'ai'
import { ChatMessage, Attachment } from "@/types/chat"
import { useDataStream } from "../chat/AIChat/data-stream-provider"
import { useSWRConfig } from 'swr'
import { unstable_serialize } from 'swr/infinite'
import { getChatHistoryPaginationKey } from '../chat/AIChat/sidebar-history'
import { ChatSDKError } from "@/lib/errors"
import { toast } from "sonner"
import { fetchWithErrorHandlers } from "@/lib/chat"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

interface SimpleChatInputProps {
  initialChatModel: string
  initialAgentId: string
  session: any
  inputvalue: string
}

export function SimpleChatInput({ initialChatModel, initialAgentId, session, inputvalue }: SimpleChatInputProps) {

  const [input, setInput] = useState<string>(inputvalue)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [usage, setUsage] = useState<LanguageModelUsage | undefined>(undefined)
  const [isNavigating, setIsNavigating] = useState(false)
  const router = useRouter()

  const id = generateUUID()
  const { mutate } = useSWRConfig()
  const { setDataStream } = useDataStream()

  useEffect(() => { 
    setInput(inputvalue)
  }, [inputvalue])

  // Initialize chat hook
  const {
    messages,
    setMessages,
    sendMessage,
    status,
    stop,
  } = useChat<ChatMessage>({
    id,
    messages: [],
    experimental_throttle: 100,
    generateId: generateUUID,
    transport: new DefaultChatTransport({
      api: '/api/chat/create',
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
    }),
    onData: (dataPart) => {
      console.log("🚀 ~ SimpleChatInput ~ dataPart:", dataPart)
      setDataStream((ds) => (ds ? [...ds, dataPart] : []));
      if (dataPart.type === 'data-usage') {
        setUsage(dataPart.data);
      }
    },
    onFinish: () => {
      mutate(unstable_serialize(getChatHistoryPaginationKey));
      localStorage.setItem('newChatQuery', input)
      // Navigate to chat page after first message
      setIsNavigating(true)
      router.push(`/chat/${id}`)
    },
    onError: (error) => {
      console.log("🚀 ~ SimpleChatInput ~ error:", error)
      if (error instanceof ChatSDKError) {
        toast.error(error.message);
      }
    },
  });

  // if (isNavigating) {
  //   return (
  //     <div className="max-w-2xl mx-auto mb-8">
  //       <div className="flex items-center justify-center p-8">
  //         <LoadingSpinner message="Redirecting to chat..." />
  //       </div>
  //     </div>
  //   )
  // }

  return (
    <div className="max-w-2xl mx-auto mb-8">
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
    </div>
  )
}
