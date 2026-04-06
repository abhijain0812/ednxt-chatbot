'use client';

import { useEffect } from 'react';
import Link from 'next/link';

const trackEvent = async (eventType, page, section = '') => {
  let deviceId = localStorage.getItem('ednxt_device_id');
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem('ednxt_device_id', deviceId);
  }
  await fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ device_id: deviceId, event_type: eventType, page, section })
  }).catch(() => {});
};

const programmes = [
  { name: 'MBA', slug: 'mba', level: 'Master\'s', duration: '2 years', info: 'Business Management' },
  { name: 'MCA', slug: 'mca', level: 'Master\'s', duration: '2 years', info: 'Computer Applications' },
  { name: 'BBA', slug: 'bba', level: 'Bachelor\'s', duration: '3 years', info: 'Business Administration' },
  { name: 'BCA', slug: 'bca', level: 'Bachelor\'s', duration: '3 years', info: 'Computer Applications' },
  { name: 'M.Com', slug: 'mcom', level: 'Master\'s', duration: '2 years', info: 'Commerce' },
  { name: 'MA', slug: 'ma', level: 'Master\'s', duration: '2 years', info: 'Arts & Sciences' },
];

export default function Home() {
  useEffect(() => {
    trackEvent('page_view', 'home');
  }, []);

  const handleChatClick = () => {
    window.dispatchEvent(new CustomEvent('openChat'));
  };

  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold mb-4">Transform Your Career with India's Leading Online University</h1>
          <p className="text-xl mb-8 text-blue-100">
            UGC-approved online programmes designed for working professionals. Learn at your pace, earn recognized degrees.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/programmes" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition text-center">
              Explore Programmes
            </Link>
            <button onClick={handleChatClick} className="bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-400 transition">
              Chat with Admissions
            </button>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white py-12 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">15000+</p>
            <p className="text-gray-600 mt-2">Active Students</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">50+</p>
            <p className="text-gray-600 mt-2">Programmes Offered</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">95%</p>
            <p className="text-gray-600 mt-2">Placement Rate</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">✓</p>
            <p className="text-gray-600 mt-2">UGC & NAAC Approved</p>
          </div>
        </div>
      </section>

      {/* Programmes Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">Our Programmes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmes.map((prog) => (
              <div key={prog.slug} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                <h3 className="text-2xl font-bold text-blue-600 mb-2">{prog.name}</h3>
                <p className="text-gray-600 mb-4">{prog.info}</p>
                <div className="space-y-2 mb-6 text-sm text-gray-700">
                  <p><span className="font-semibold">Level:</span> {prog.level}</p>
                  <p><span className="font-semibold">Duration:</span> {prog.duration}</p>
                </div>
                <Link href={`/programmes/${prog.slug}`} className="text-blue-600 font-semibold hover:text-blue-700">
                  Learn More →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-gradient-to-r from-indigo-50 to-blue-50 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">Why Choose EdNxt?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg p-8 shadow">
              <div className="text-4xl mb-4">📺</div>
              <h3 className="text-xl font-bold mb-3">Live + Recorded Classes</h3>
              <p className="text-gray-600">
                Access flexible learning with both live interactive sessions and recorded content for self-paced learning.
              </p>
            </div>
            <div className="bg-white rounded-lg p-8 shadow">
              <div className="text-4xl mb-4">🏢</div>
              <h3 className="text-xl font-bold mb-3">Industry-Ready Curriculum</h3>
              <p className="text-gray-600">
                Designed in collaboration with industry leaders to ensure you learn relevant, in-demand skills.
              </p>
            </div>
            <div className="bg-white rounded-lg p-8 shadow">
              <div className="text-4xl mb-4">⏰</div>
              <h3 className="text-xl font-bold mb-3">Flexible Schedule</h3>
              <p className="text-gray-600">
                Study while working. Classes fit around your professional and personal commitments.
              </p>
            </div>
            <div className="bg-white rounded-lg p-8 shadow">
              <div className="text-4xl mb-4">🎓</div>
              <h3 className="text-xl font-bold mb-3">Recognised Degree</h3>
              <p className="text-gray-600">
                UGC-approved degrees recognized nationally and internationally by employers worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="bg-blue-600 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="mb-8 text-lg">Get expert guidance on choosing the right programme for your career goals.</p>
          <button onClick={handleChatClick} className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
            Chat with Our Counsellors
          </button>
        </div>
      </section>
    </div>
  );
}
