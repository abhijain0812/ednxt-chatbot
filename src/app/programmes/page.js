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

// Sample programmes data
const programmes = [
  {
    slug: 'mba',
    name: 'Master of Business Administration (MBA)',
    degree: 'Master\'s',
    duration: '2 years',
    fees: 'INR 2,50,000',
    specialisations: 3,
    description: 'Leadership & Management'
  },
  {
    slug: 'mca',
    name: 'Master of Computer Applications (MCA)',
    degree: 'Master\'s',
    duration: '2 years',
    fees: 'INR 2,00,000',
    specialisations: 2,
    description: 'Advanced Computing'
  },
  {
    slug: 'bba',
    name: 'Bachelor of Business Administration (BBA)',
    degree: 'Bachelor\'s',
    duration: '3 years',
    fees: 'INR 1,50,000',
    specialisations: 4,
    description: 'Business Fundamentals'
  },
  {
    slug: 'bca',
    name: 'Bachelor of Computer Applications (BCA)',
    degree: 'Bachelor\'s',
    duration: '3 years',
    fees: 'INR 1,25,000',
    specialisations: 3,
    description: 'Computer Science Foundation'
  },
  {
    slug: 'mcom',
    name: 'Master of Commerce (M.Com)',
    degree: 'Master\'s',
    duration: '2 years',
    fees: 'INR 1,75,000',
    specialisations: 2,
    description: 'Finance & Accounting'
  },
  {
    slug: 'ma',
    name: 'Master of Arts (MA)',
    degree: 'Master\'s',
    duration: '2 years',
    fees: 'INR 1,50,000',
    specialisations: 5,
    description: 'Liberal Arts & Sciences'
  },
];

export default function ProgrammesPage() {
  useEffect(() => {
    trackEvent('page_view', 'programmes');
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">Our Programmes</h1>
          <p className="text-blue-100">Explore our diverse range of UGC-approved online programmes</p>
        </div>
      </section>

      {/* Programmes Grid */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmes.map((prog) => (
              <div key={prog.slug} className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6">
                  <h3 className="text-xl font-bold">{prog.name}</h3>
                </div>
                <div className="p-6">
                  <p className="text-gray-700 mb-4 font-semibold">{prog.description}</p>
                  <div className="space-y-3 mb-6 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Degree Level:</span>
                      <span className="font-semibold">{prog.degree}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span className="font-semibold">{prog.duration}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Fees:</span>
                      <span className="font-semibold">{prog.fees}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Specialisations:</span>
                      <span className="font-semibold">{prog.specialisations}</span>
                    </div>
                  </div>
                  <Link href={`/programmes/${prog.slug}`} className="block bg-blue-600 text-white text-center py-2 rounded-lg font-semibold hover:bg-blue-700 transition">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Info Banner */}
      <section className="bg-blue-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg p-8 shadow">
            <h2 className="text-2xl font-bold mb-4 text-blue-600">Need Help Choosing?</h2>
            <p className="text-gray-700 mb-6">
              Our admission counsellors can help you select the programme that best fits your career aspirations and schedule. They'll guide you through the entire process.
            </p>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('openChat'))}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Chat with a Counsellor
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
