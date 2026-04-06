'use client';

import { useEffect } from 'react';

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

export default function AdmissionsPage() {
  useEffect(() => {
    trackEvent('page_view', 'admissions');
  }, []);

  const handleChatClick = () => {
    window.dispatchEvent(new CustomEvent('openChat'));
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">Admissions Process</h1>
          <p className="text-blue-100">Simple, transparent, and student-friendly admission journey</p>
        </div>
      </section>

      {/* Step-by-Step Process */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">4-Step Admission Process</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="relative">
              <div className="bg-white rounded-lg shadow-lg p-8 h-full">
                <div className="absolute -top-6 left-8 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  1
                </div>
                <h3 className="text-xl font-bold mt-4 mb-4 text-blue-600">Enquiry & Registration</h3>
                <p className="text-gray-700 mb-4">
                  Submit your enquiry with basic details. Get instant access to programme information and brochures.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✓ Free consultation</li>
                  <li>✓ Instant brochure</li>
                  <li>✓ No commitment</li>
                </ul>
              </div>
              <div className="hidden md:block absolute top-1/2 -right-6 w-12 h-1 bg-blue-300"></div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="bg-white rounded-lg shadow-lg p-8 h-full">
                <div className="absolute -top-6 left-8 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  2
                </div>
                <h3 className="text-xl font-bold mt-4 mb-4 text-blue-600">Counselling Session</h3>
                <p className="text-gray-700 mb-4">
                  One-on-one guidance with admission counsellor to discuss programme fit and career goals.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✓ Expert guidance</li>
                  <li>✓ Flexible timing</li>
                  <li>✓ Personalized advice</li>
                </ul>
              </div>
              <div className="hidden md:block absolute top-1/2 -right-6 w-12 h-1 bg-blue-300"></div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="bg-white rounded-lg shadow-lg p-8 h-full">
                <div className="absolute -top-6 left-8 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  3
                </div>
                <h3 className="text-xl font-bold mt-4 mb-4 text-blue-600">Application & Registration</h3>
                <p className="text-gray-700 mb-4">
                  Submit online application with required documents and complete registration process.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✓ Online submission</li>
                  <li>✓ Quick processing</li>
                  <li>✓ Document upload</li>
                </ul>
              </div>
              <div className="hidden md:block absolute top-1/2 -right-6 w-12 h-1 bg-blue-300"></div>
            </div>

            {/* Step 4 */}
            <div className="relative">
              <div className="bg-white rounded-lg shadow-lg p-8 h-full">
                <div className="absolute -top-6 left-8 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  4
                </div>
                <h3 className="text-xl font-bold mt-4 mb-4 text-blue-600">Enrollment & Start</h3>
                <p className="text-gray-700 mb-4">
                  Complete payment, get your admission letter, and start your learning journey with us.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✓ Flexible payment</li>
                  <li>✓ Course access</li>
                  <li>✓ Support team</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Eligibility Requirements */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Eligibility Requirements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="rounded-lg border-2 border-blue-200 p-8 bg-blue-50">
              <h3 className="text-xl font-bold mb-4 text-blue-900">Bachelor's Programmes</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span>12th pass (any stream) with minimum 50% marks</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span>Age above 18 years at the time of admission</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span>Valid government ID and contact information</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span>Stable internet connection for online classes</span>
                </li>
              </ul>
            </div>

            <div className="rounded-lg border-2 border-indigo-200 p-8 bg-indigo-50">
              <h3 className="text-xl font-bold mb-4 text-indigo-900">Master's Programmes</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="text-indigo-600 font-bold mr-3">✓</span>
                  <span>Bachelor's degree from a recognized university</span>
                </li>
                <li className="flex items-start">
                  <span className="text-indigo-600 font-bold mr-3">✓</span>
                  <span>Minimum 50% marks in graduation</span>
                </li>
                <li className="flex items-start">
                  <span className="text-indigo-600 font-bold mr-3">✓</span>
                  <span>Working professionals are preferred and encouraged</span>
                </li>
                <li className="flex items-start">
                  <span className="text-indigo-600 font-bold mr-3">✓</span>
                  <span>Relevant work experience is an added advantage</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Required Documents */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Required Documents</h2>
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-bold mb-4 text-blue-600">Academic Documents</h3>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">10th & 12th Passing Certificate/Mark Sheet</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">Bachelor's Degree Certificate (for Master's)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">Semester-wise Mark Sheets</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">Migration Certificate (if applicable)</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-4 text-blue-600">Personal Documents</h3>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">Valid ID Proof (Passport/Aadhar/PAN)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">Recent Passport-size Photograph (4x6)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">Proof of Address</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 font-bold mr-3">📄</span>
                    <span className="text-gray-700">Birth Certificate</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> All documents should be clear, recent, and either original or certified copies. Digital/scanned copies are acceptable for online submission. Original documents may be required for verification during enrollment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Admission Timeline</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
                <div className="w-1 h-12 bg-blue-300"></div>
              </div>
              <div className="pb-8">
                <h4 className="font-bold text-gray-800">Day 1 - Enquiry</h4>
                <p className="text-gray-600 text-sm">Submit your enquiry and receive instant brochure</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
                <div className="w-1 h-12 bg-blue-300"></div>
              </div>
              <div className="pb-8">
                <h4 className="font-bold text-gray-800">Day 2-3 - Counselling</h4>
                <p className="text-gray-600 text-sm">Schedule and complete your counselling session with our expert team</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
                <div className="w-1 h-12 bg-blue-300"></div>
              </div>
              <div className="pb-8">
                <h4 className="font-bold text-gray-800">Day 4-7 - Application</h4>
                <p className="text-gray-600 text-sm">Submit online application with all required documents</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">4</div>
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Day 8-10 - Approval & Enrollment</h4>
                <p className="text-gray-600 text-sm">Get approval letter, complete payment, and enroll for your programme</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-12 shadow-xl">
          <h2 className="text-4xl font-bold mb-4">Start Your Admissions Journey Today</h2>
          <p className="text-lg mb-8 text-blue-100">
            Get personalized guidance from our admission counsellors who will help you choose the right programme and guide you through the entire process.
          </p>
          <button
            onClick={handleChatClick}
            className="bg-white text-blue-600 px-10 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition"
          >
            Start Your Journey Now
          </button>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">How long does the admission process take?</h3>
              <p className="text-gray-700">The entire process typically takes 7-10 days from enquiry to enrollment. However, it can be faster based on document readiness.</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">When can I start my programme?</h3>
              <p className="text-gray-700">We have flexible intake throughout the year. You can start almost any month based on your convenience and programme availability.</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">Is counselling mandatory?</h3>
              <p className="text-gray-700">While counselling is highly recommended to understand programme fit and clear doubts, you can proceed without it if you prefer self-guided admission.</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">Can I apply for multiple programmes?</h3>
              <p className="text-gray-700">Yes, you can apply for multiple programmes. Our counsellors can help you understand which ones suit your profile best.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
