import { db } from '@/lib/db';
import { presets } from '@/lib/db/schema';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
    try {
        const allPresets = await db.select().from(presets);
        return NextResponse.json(allPresets);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch presets' }, { status: 500 });
    }
}