'use server';
import { fetchWithAuth } from '@/lib/api';

export async function getProfesionales() {
  try {
    const data = await fetchWithAuth('/profesionales/');
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.error('Error in getProfesionales:', e);
    return [];
  }
}
