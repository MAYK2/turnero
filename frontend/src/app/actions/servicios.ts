'use server';

import { fetchWithAuth } from '@/lib/api';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function getServicios() {
  try {
    return await fetchWithAuth('/servicios/');
  } catch (e) {
    console.error('Failed to fetch servicios:', e);
    return [];
  }
}

export async function createServicio(data: { nombre: string; precio: number }) {
  try {
    const res = await fetchWithAuth('/servicios/', {
      method: 'POST',
      body: JSON.stringify({ ...data, activo: true }),
    });
    revalidatePath('/servicios');
    revalidatePath('/reservar');
    return { success: true, data: res };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateServicio(id: number, data: { nombre?: string; precio?: number }) {
  try {
    const res = await fetchWithAuth(`/servicios/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    revalidatePath('/servicios');
    revalidatePath('/reservar');
    return { success: true, data: res };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteServicio(id: number) {
  try {
    // Note: fetchWithAuth currently expects JSON back. DELETE 204 returns no body.
    // Let's handle an empty 204 response safely.
    // I will temporarily do a basic fetch for DELETE to avoid JSON parsing error.
    const cookieStore = await cookies();
    const token = cookieStore.get('access_token')?.value;
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5055';
    
    const res = await fetch(`${API_BASE_URL}/servicios/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!res.ok) throw new Error('Failed to delete');
    
    revalidatePath('/servicios');
    revalidatePath('/reservar');
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
