'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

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
const programmesData = {
  mba: {
    name: 'Master of Business Administration (MBA)',
    degree: 'Master\'s',
    duration: '2 years',
    registrationFee: 'INR 50,000',
    semesterFee: 'INR 50,000',
    totalFee: 'INR 2,50,000',
    overview: 'Develop advanced business management skills with our industry-focused MBA programme. Designed for working professionals seeking to advance their careers.',
    curriculum: [
      'Business Strategy & Leadership',
      'Financial Management',
      'Marketing Management',
      'Organizational Behavior',
      'Business Analytics',
      'International Business'
    ],
    specialisations: ['Finance', 'Marketing', 'Operations'],
    eligibility: 'Bachelor\'s degree from a recognized university with minimum 50% marks',
    placements: '95% placement rate with average package of INR 12-15 LPA',
  },
  mca: {
    name: 'Master of Computer Applications (MCA)',
    degree: 'Master\'s',
    duration: '2 years',
    registrationFee: 'INR 50,000',
    semesterFee: 'INR 37,500',
    totalFee: 'INR 2,00,000',
    overview: 'Master advanced computing concepts and develop expertise in software development. Perfect for IT professionals seeking specialization.',
    curriculum: [
      'Data Structures & Algorithms',
      'Software Engineering',
      'Database Management Systems',
      'Web Development',
      'Cloud Computing',
      'Artificial Intelligence'
    ],
    specialisations: ['Full Stack Development', 'Cloud & DevOps'],
    eligibility: 'Bachelor\'s degree in any stream with minimum 50% marks',
    placements: '98% placement rate with average package of INR 10-14 LPA',
  },
  bba: {
    name: 'Bachelor of Business Administration (BBA)',
    degree: 'Bachelor\'s',
    duration: '3 years',
    registrationFee: 'INR 40,000',
    semesterFee: 'INR 36,667',
    totalFee: 'INR 1,50,000',
    overview: 'Build a strong foundation in business management and commerce. Ideal for school graduates aspiring for business careers.',
    curriculum: [
      'Business Fundamentals',
      'Accounting & Finance',
      'Business Communication',
      'Marketing Principles',
      'Human Resource Management',
      'Entrepreneurship'
    ],
    specialisations: ['Finance', 'Marketing', 'HR', 'Entrepreneurship'],
    eligibility: '12th pass from any stream with minimum 50% marks',
    placements: '90% placement rate with average package of INR 6-9 LPA',
  },
  bca: {
    name: 'Bachelor of Computer Applications (BCA)',
    degree: 'Bachelor\'s',
    duration: '3 years',
    registrationFee: 'INR 40,000',
    semesterFee: 'INR 28,333',
    totalFee: 'INR 1,25,000',
    overview: 'Comprehensive computer science education for the digital age. Launch your IT career with hands-on programming skills.',
    curriculum: [
      'Programming Fundamentals',
      'Web Development',
      'Database Design',
      'Networks & Security',
      'Mobile App Development',
      'Software Development'
    ],
    specialisations: ['Web Development', 'Mobile Development', 'System Administration'],
    eligibility: '12th pass from any stream with minimum 50% marks',
    placements: '93% placement rate with average package of INR 5-8 LPA',
  },
  mcom: {
    name: 'Master of Commerce (M.Com)',
    degree: 'Master\'s',
    duration: '2 years',
    registrationFee: 'INR 50,000',
    semesterFee: 'INR 31,250',
    totalFee: 'INR 1,75,000',
    overview: 'Advanced commerce education with focus on accounting, auditing, and financial analysis for professional growth.',
    curriculum: [
      'Advanced Accounting',
      'Auditing & Assurance',
      'Taxation',
      'Cost Accounting',
      'Financial Analysis',
      'Corporate Finance'
    ],
    specialisations: ['Accounting', 'Taxation'],
    eligibility: 'Bachelor\'s degree with Commerce major or equivalent with minimum 50% marks',
    placements: '92% placement rate with average package of INR 8-11 LPA',
  },
  ma: {
    name: 'Master of Arts (MA)',
    degree: 'Master\'s',
    duration: '2 years',
    registrationFee: 'INR 45,000',
    semesterFee: 'INR 26,250',
    totalFee: 'INR 1,50,000',
    overview: 'Liberal arts education expanding horizons across humanities and social sciences with research focus.',
    curriculum: [
      'Research Methodology',
      'Critical Thinking',
      'Historical Analysis',
      'Sociology & Culture',
      'Literature & Philosophy',
      'Contemporary Issues'
    ],
    specialisations: ['English', 'History', 'Sociology', 'Philosophy', 'Economics'],
    eligibility: 'Bachelor\'s degree from a recognized university with minimum 50% marks',
    placements: '85% placement rate with average package of INR 5-7 LPA',
  },
};

export default function ProgrammeDetailPage() {
  const params = useParams();
  const slug = params.slug;
  const [activeTab, setActiveTab] = useState('overview');

  const programme = programmesData[slug];

  useEffect(() => {
    trackEvent('programme_detail_view', 'programme_detail', slug);
  }, [slug]);

  if (!programme) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-700 mb-4">Programme not found</h1>
          <a href="/programmes" className="text-blue-600 font-semibold hover:underline">Back to Programmes</a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">{programme.name}</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-blue-100 text-sm">Degree Level</p>
              <p className="text-xl font-semibold">{programme.degree}</p>
            </div>
            <div>
              <p className="text-blue-100 text-sm">Duration</p>
              <p className="text-xl font-semibold">{programme.duration}</p>
            </div>
            <div>
              <p className="text-blue-100 text-sm">Total Fees</p>
              <p className="text-xl font-semibold">{programme.totalFee}</p>
            </div>
            <div>
              <p className="text-blue-100 text-sm">Specialisations</p>
              <p className="text-xl font-semibold">{programme.specialisations.length}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 bg-white rounded-lg p-2 shadow">
            {['overview', 'curriculum', 'specialisations', 'eligibility', 'fees', 'placements'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded font-semibold transition ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow p-8">
                {activeTab === 'overview' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Programme Overview</h2>
                    <p className="text-gray-700 mb-6 leading-relaxed">{programme.overview}</p>
                    <div className="bg-blue-50 rounded p-6 border-l-4 border-blue-600">
                      <h3 className="font-semibold mb-2">Key Highlights</h3>
                      <ul className="space-y-2 text-gray-700">
                        <li>✓ 100% Online & Flexible Learning</li>
                        <li>✓ Industry-Expert Faculty</li>
                        <li>✓ Hands-on Projects & Case Studies</li>
                        <li>✓ Career Support & Placement Assistance</li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === 'curriculum' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6">Curriculum</h2>
                    <p className="text-gray-700 mb-6">Core subjects and courses included in this programme:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {programme.curriculum.map((subject, idx) => (
                        <div key={idx} className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
                          <p className="font-semibold text-gray-800">{subject}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'specialisations' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6">Specialisations</h2>
                    <p className="text-gray-700 mb-6">Choose from these specialisation tracks:</p>
                    <div className="space-y-4">
                      {programme.specialisations.map((spec, idx) => (
                        <div key={idx} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                          <p className="font-semibold text-blue-900 text-lg">{spec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'eligibility' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6">Eligibility Requirements</h2>
                    <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-600 mb-6">
                      <p className="text-gray-800">{programme.eligibility}</p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-lg mb-2">Required Documents</h3>
                        <ul className="space-y-2 text-gray-700">
                          <li>✓ Bachelor's/12th Degree Certificate</li>
                          <li>✓ Mark Sheets/Transcripts</li>
                          <li>✓ Valid Government ID</li>
                          <li>✓ Recent Passport-size Photograph</li>
                          <li>✓ Email & Phone Number</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'fees' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6">Fee Structure</h2>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg">
                        <span className="font-semibold">Registration Fee</span>
                        <span className="text-blue-600 font-bold">{programme.registrationFee}</span>
                      </div>
                      <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg">
                        <span className="font-semibold">Semester Fee</span>
                        <span className="text-blue-600 font-bold">{programme.semesterFee}</span>
                      </div>
                      <div className="flex justify-between items-center bg-blue-100 p-4 rounded-lg border-2 border-blue-600">
                        <span className="font-bold text-lg">Total Cost</span>
                        <span className="text-blue-700 font-bold text-xl">{programme.totalFee}</span>
                      </div>
                    </div>
                    <div className="mt-6 bg-indigo-50 rounded-lg p-4">
                      <p className="text-sm text-gray-700"><strong>Note:</strong> EMI options and scholarships available. Discuss with counsellor for more details.</p>
                    </div>
                  </div>
                )}

                {activeTab === 'placements' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6">Placements & Career</h2>
                    <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border-l-4 border-green-600 mb-6">
                      <p className="text-gray-800 text-lg">{programme.placements}</p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-lg mb-3">Career Support</h3>
                        <ul className="space-y-2 text-gray-700">
                          <li>✓ Resume Building & Interview Coaching</li>
                          <li>✓ Industry Connections & Networking</li>
                          <li>✓ Job Portal Access & Referrals</li>
                          <li>✓ LinkedIn Profile Optimization</li>
                          <li>✓ Lifetime Placement Assistance</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar CTA */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6 sticky top-20">
                <h3 className="text-xl font-bold mb-4">Interested in this Programme?</h3>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('openChat', { detail: { programme: programme.name } }))}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition mb-4"
                >
                  Chat with Admissions Counsellor
                </button>
                <p className="text-sm text-gray-600 text-center mb-4">Get personalized guidance for this programme</p>

                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Quick Facts</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Admission Process</span>
                      <span className="font-semibold">5 Steps</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg. Processing</span>
                      <span className="font-semibold">2-3 weeks</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Start Date</span>
                      <span className="font-semibold">Flexible</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
