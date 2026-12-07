import type { Metadata } from 'next';
import './globals.css';
import './doctor-theme.css';
export const metadata: Metadata = {
  title: 'Healthcare Doctor Portal',
  description: 'Doctor appointment management portal',
};
const themeScript = `(function () {
  var mode;
  try { mode = localStorage.getItem('healthcare-doctor-theme'); } catch (_) {}
  if (mode !== 'dark' && mode !== 'light') {
    mode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = mode;
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
