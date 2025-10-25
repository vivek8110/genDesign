import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
                    supabaseResponse = NextResponse.next({
                        request,
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    const publicRoutes: string[] = [];
    const authRoutes: string[] = [];

    const isPublicRoute = publicRoutes.some(route => request.nextUrl.pathname.startsWith(route));
    const isAuthRoute = authRoutes.some(route => request.nextUrl.pathname.startsWith(route));
    console.log({ isPublicRoute, isAuthRoute });

    if (isPublicRoute) {
        return supabaseResponse;
    }

    // refreshing the auth token
    const { data: { user } } = await supabase.auth.getUser();

    console.log({ isAuthRoute, user });
    if (!isAuthRoute && !user) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return supabaseResponse
}