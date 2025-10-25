import { DataStreamHandler } from "@/components/chat/AIChat/data-stream-handler";
import ChatPanel from "@/components/chat/chat-panel";
import { HomePage } from "@/components/Home";
import { DEFAULT_AGENT_ID } from "@/constant";
import { DEFAULT_CHAT_MODEL } from "@/lib/ai/provider-config";
import { generateUUID } from "@/lib/chat";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) {
    return redirect("/login")
  }

  const id = generateUUID();

  const cookieStore = await cookies();
  const modelIdFromCookie = cookieStore.get('chat-model');
  const agentFromCookie = cookieStore.get('agent');

  return (
    <>
      {/* <ChatPanel
        key={id}
        id={id}
        initialMessages={[]}
        initialChatModel={modelIdFromCookie ? modelIdFromCookie.value : DEFAULT_CHAT_MODEL}
        initialAgentId={agentFromCookie ? agentFromCookie.value : DEFAULT_AGENT_ID}
        isReadonly={false}
        session={session}
        autoResume={false}
        variant="full"
      />
      <DataStreamHandler /> */}
      <HomePage 
        session={session}
        modelIdFromCookie={modelIdFromCookie?.value||DEFAULT_CHAT_MODEL}
        agentFromCookie={agentFromCookie?.value||DEFAULT_AGENT_ID}
      />
    </>
  );
}
