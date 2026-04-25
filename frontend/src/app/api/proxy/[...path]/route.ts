import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const API_BASE_URL = process.env.INTERNAL_API_URL || 'http://backend:8000';

async function handleProxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const { path: pathArray } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get('access_token')?.value;

    if (!token) {
      return NextResponse.json({ detail: 'No auth token found in cookies' }, { status: 401 });
    }

    const path = pathArray.join('/');
    const url = new URL(request.url);
    // Forward all search params verbatim
    const searchParams = url.searchParams.toString();
    const targetUrl = `${API_BASE_URL}/${path}${searchParams ? `?${searchParams}` : ''}`;

    const headers = new Headers();
    headers.set('Authorization', `Bearer ${token}`);
    headers.set('Content-Type', 'application/json');

    // Parse body if method expects one
    let body = undefined;
    if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
      try {
        body = JSON.stringify(await request.json());
      } catch (e) {
        // body might be empty
      }
    }

    const backendResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
    });

    let backendData = null;
    const contentType = backendResponse.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      backendData = await backendResponse.json();
    }

    if (!backendResponse.ok) {
      return NextResponse.json(backendData || { detail: 'Error en el backend' }, { status: backendResponse.status });
    }

    return backendResponse.status === 204
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json(backendData);
  } catch (error: any) {
    console.error('Proxy Fetch Error:', error);
    return NextResponse.json({ detail: 'Internal Server Error' }, { status: 500 });
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PATCH = handleProxy;
export const PUT = handleProxy;
export const DELETE = handleProxy;
