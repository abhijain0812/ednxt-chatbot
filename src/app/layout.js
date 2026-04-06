import Link from 'next/link';
import ChatWidget from '@/components/ChatWidget';
import './globals.css';

export const metadata = {
  title: 'EdNxt University Online',
  description: 'Transform your career with India\'s leading UGC-approved online university. Explore MBA, MCA, BBA, BCA, M.Com, and MA programmes.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
        <nav className="bg-blue-900 text-white sticky top-0 z-50 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center space-x-2">
                <div className="text-xl font-bold">EdNxt</div>
                <div className="hidden sm:block text-sm">University Online</div>
              </Link>
              <div className="flex space-x-8 text-sm">
                <Link href="/" className="hover:text-blue-200 transition">Home</Link>
                <Link href="/programmes" className="hover:text-blue-200 transition">Programmes</Link>
                <Link href="/fees" className="hover:text-blue-200 transition">Fees</Link>
                <Link href="/admissions" className="hover:text-blue-200 transition">Admissions</Link>
                <Link href="/admin" className="hover:text-blue-200 transition">Admin</Link>
              </div>
            </div>
          </div>
        </nav>

        <main className="min-h-screen">
          {children}
        </main>

        <ChatWidget />
      </body>
    </html>
  );
}
