import type { NextRequest } from 'next/server';
import { BackendError, getVideos } from '@/features/videos/api';
import { parseVideoQuery } from '@/features/videos/lib/query';

/** BFF for the dashboard table: the browser never sees the backend URL. */
export async function GET(request: NextRequest) {
  const query = parseVideoQuery(request.nextUrl.searchParams);
  try {
    return Response.json(await getVideos(query), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    if (error instanceof BackendError) {
      console.error(error.message);
      return Response.json({ error: 'backend unavailable' }, { status: 502 });
    }
    throw error;
  }
}
