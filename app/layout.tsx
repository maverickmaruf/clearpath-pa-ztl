import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/ui';
export const metadata: Metadata = { title: 'ClearPath PA', description: 'Prior authorization copilot for US specialty clinics. Synthetic demo.', icons: { icon: '/icon.svg' } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Header /><main id="main">{children}</main>
    <footer><p>Synthetic demo. Not for real patient data. The app makes no care or coverage decisions. CPT is a registered trademark of the American Medical Association; service descriptions here are our own.</p>
      {[['/data', 'Data'], ['/security', 'Security'], ['/architecture', 'Architecture'], ['/presentation', 'Presentation'], ['/pitchdeck', 'Pitch deck'], ['/audit', 'Audit']].map(([h, l]) => <a key={h} href={h}>{l}</a>)}</footer>
  </body></html>;
}
