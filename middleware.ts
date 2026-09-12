import { NextResponse, type NextRequest } from 'next/server'

// [DEV MODE]: Login lock bypassed so developer can test all features directly.
// Auth verification logic archived for future reactivation.
export async function middleware(request: NextRequest) {
  return NextResponse.next({ request: { headers: request.headers } })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
}
