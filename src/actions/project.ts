'use server';

import { createClient } from "@/lib/supabase/server";

export async function getProject({ projectId }: { projectId: string }) {
    const supabase = await createClient();
    try {
        const { data: project, error } = await supabase
            .from('projects')
            .select('*')
            .eq('id', projectId)
            .single();

        if (error) {
            throw error;
        }

        return project;
    } catch (error) {
        console.error('Error getting chats by project id:', error);
        return null;
    }
}
