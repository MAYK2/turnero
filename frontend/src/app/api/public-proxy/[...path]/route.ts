import { NextRequest, NextResponse } from 'next/server';

const API_BASE_URL = process.env.INTERNAL_API_URL || 'http://backend:8000';

async function handlePublicProxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const { path: pathArray } = await params;
    const path = pathArray.join('/');
    const url = new URL(request.url);
    const searchParams = url.searchParams.toString();
    const targetUrl = `${API_BASE_URL}/${path}${searchParams ? `?${searchParams}` : ''}`;

    const headers = new Headers();
    headers.set('Content-Type', 'application/json');

    let body = undefined;
    if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
      try {
        body = JSON.stringify(await request.json());
      } catch (e) {}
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
        // Return error status directly
      return NextResponse.json(backendData || { detail: 'Error en el backend' }, { status: backendResponse.status });
    }

    return backendResponse.status === 204
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json(backendData);
  } catch (error: any) {
    console.error('Public Proxy Fetch Error:', error);
    return NextResponse.json({ detail: 'Internal Server Error' }, { status: 500 });
  }
}

export const GET = handlePublicProxy;
export const POST = handlePublicProxy;
export const PATCH = handlePublicProxy;
export const PUT = handlePublicProxy;
export const DELETE = handlePublicProxy;
