

import { cookies } from 'next/headers';
import { DataStreamHandler } from '@/components/chat/AIChat/data-stream-handler';
import { notFound, redirect } from 'next/navigation';
import { convertToUIMessages } from '@/lib/chat';
import ChatPanel from '@/components/chat/chat-panel';
import { getChatById, getMessagesByChatId } from '@/lib/db/queries';
import { createClient } from '@/lib/supabase/server';
import {  DEFAULT_IMAGE_MODEL } from '@/lib/ai/provider-config';
import Header from '@/components/chat/header';
import CanvasToolBar from '@/components/chat/canvas-toolbar';
import { DEFAULT_AGENT_ID } from '@/constant';
import { Suspense } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { getPresets } from '@/lib/db/queries';
import { CanvasInterface } from '@/components/chat/canvas-interface';
import CanvasWrapper from '@/components/chat/canvas-wrapper';
import LeftImageSidebar from '@/components/chat/left-image-sidebar';

export default async function Page(props: {
    params: Promise<{ projectId: string }>;
}) {

    const awaitedProps = await props;
    const params = await awaitedProps.params;

    const { projectId } = params;

    const chat = await getChatById({ id: projectId });

    if (!chat) {
        notFound();
    }

    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        redirect('/login');
    }

    if (chat.visibility === 'private') {
        if (!session.user) {
            return notFound();
        }

        if (session.user.id !== chat.userId) {
            return notFound();
        }
    }

    const messagesFromDb = await getMessagesByChatId({
        id: projectId,
    });

    const uiMessages = convertToUIMessages(messagesFromDb);

    const cookieStore = await cookies();
    const chatModelFromCookie = cookieStore.get('chat-model');
    const agentFromCookie = cookieStore.get('agent');

    // Get presets and use the first one as default
    const presetsData = await getPresets();
    const defaultAgentId = presetsData.length > 0 ? presetsData[0].agentId : DEFAULT_AGENT_ID;

    return (
        <Suspense fallback={
            <div className="flex h-screen overflow-hidden w-full bg-background text-foreground p-2 font-mono">
                <div className="flex-1 flex items-center justify-center">
                    <LoadingSpinner message="Loading chat..." />
                </div>
            </div>
        }>
            <div className="flex h-screen overflow-hidden w-full bg-background text-foreground p-2 font-mono">
                <main className="flex flex-1">
                    <div className="flex flex-col flex-1">
                        <Header />
                        <div className="flex flex-1">
                            {/* <CanvasToolBar /> */}
                            <LeftImageSidebar />
                            <div className="relative flex-1">
                                {/* <CanvasWrapper messages={uiMessages} /> */}
                                <CanvasInterface messages={uiMessages} projectId={projectId}/>
                            </div>
                        </div>
                    </div>
                    <div className='hidden w-[30%] flex-col border bg-background p-4 lg:flex rounded-lg relative z-20'>
                        <ChatPanel
                            id={chat.id}
                            initialMessages={uiMessages}
                            initialChatModel={DEFAULT_IMAGE_MODEL}
                            initialAgentId={defaultAgentId}
                            isReadonly={session?.user?.id !== chat.userId}
                            session={session}
                            autoResume={true}
                            initialLastContext={chat.lastContext ?? undefined}
                        // variant="sidebar"
                        />
                        <DataStreamHandler />
                    </div>
                </main>
            </div>
        </Suspense>
    );
}
