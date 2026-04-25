import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gestión de Turnos | Matrix Flow',
  description: 'Sistema integral de gestión de turnos multi-tenant.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="layout">
        {children}
      </body>
    </html>
  );
}

