import { redirect } from 'next/navigation';

export default function RootPage() {
  // Redirigir la raíz ('/') inmediatamente al panel de control corporativo ('/dashboard')
  redirect('/dashboard');
}
