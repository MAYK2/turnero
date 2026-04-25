'use server';
import { fetchWithAuth } from '@/lib/api';

export async function getClientes() {
  try {
    const data = await fetchWithAuth('/clientes/');
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.error('Error in getClientes:', e);
    return [];
  }
}
