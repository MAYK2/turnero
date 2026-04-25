'use server';
import { fetchWithAuth } from '@/lib/api';
import { revalidatePath } from 'next/cache';

export async function getTurnos() {
  try {
    const data = await fetchWithAuth('/turnos/');
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.error('Error in getTurnos:', e);
    return [];
  }
}

export async function updateTurnoStatus(id: number, estado: string) {
  try {
    const res = await fetchWithAuth(`/turnos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    });
    revalidatePath('/dashboard');
    revalidatePath('/usuarios');
    return { success: true, data: res };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
