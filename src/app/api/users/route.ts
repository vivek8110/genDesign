import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
    try {
        const allUsers = await db.select().from(users);
        return NextResponse.json(allUsers);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}