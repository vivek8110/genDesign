import { HomePage } from "@/components/Home";
import { DEFAULT_AGENT_ID } from "@/constant";
import { DEFAULT_IMAGE_MODEL } from "@/lib/ai/provider-config";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) {
    return redirect("/login");
  }

  const cookieStore = await cookies();
  const modelIdFromCookie = cookieStore.get('chat-model');
  const agentFromCookie = cookieStore.get('agent');

  return (
    <HomePage 
      session={session}
      modelIdFromCookie={modelIdFromCookie?.value||DEFAULT_IMAGE_MODEL}
      agentFromCookie={agentFromCookie?.value||DEFAULT_AGENT_ID}
    />
  );
}
