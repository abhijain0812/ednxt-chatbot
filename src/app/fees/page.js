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

const programmes = [
  { name: 'MBA', duration: '2 years', registration: 'INR 50,000', semester: 'INR 50,000', total: 'INR 2,50,000' },
  { name: 'MCA', duration: '2 years', registration: 'INR 50,000', semester: 'INR 37,500', total: 'INR 2,00,000' },
  { name: 'BBA', duration: '3 years', registration: 'INR 40,000', semester: 'INR 36,667', total: 'INR 1,50,000' },
  { name: 'BCA', duration: '3 years', registration: 'INR 40,000', semester: 'INR 28,333', total: 'INR 1,25,000' },
  { name: 'M.Com', duration: '2 years', registration: 'INR 50,000', semester: 'INR 31,250', total: 'INR 1,75,000' },
  { name: 'MA', duration: '2 years', registration: 'INR 45,000', semester: 'INR 26,250', total: 'INR 1,50,000' },
];

export default function FeesPage() {
  useEffect(() => {
    trackEvent('page_view', 'fees');
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">Fee Structure</h1>
          <p className="text-blue-100">Transparent and affordable education with flexible payment options</p>
        </div>
      </section>

      {/* Fee Table */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Programme Fees</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">Programme</th>
                    <th className="px-6 py-4 text-left font-semibold">Duration</th>
                    <th className="px-6 py-4 text-left font-semibold">Registration Fee</th>
                    <th className="px-6 py-4 text-left font-semibold">Semester Fee</th>
                    <th className="px-6 py-4 text-left font-semibold">Total Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {programmes.map((prog, idx) => (
                    <tr key={idx} className={`border-t ${idx % 2 === 0 ? 'bg-white' : 'bg-blue-50'}`}>
                      <td className="px-6 py-4 font-semibold text-gray-800">{prog.name}</td>
                      <td className="px-6 py-4 text-gray-700">{prog.duration}</td>
                      <td className="px-6 py-4 text-gray-700">{prog.registration}</td>
                      <td className="px-6 py-4 text-gray-700">{prog.semester}</td>
                      <td className="px-6 py-4 font-bold text-blue-600">{prog.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* EMI & Financial Options */}
      <section className="py-12 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Financial Options</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* EMI Section */}
            <div className="rounded-lg shadow p-8 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
              <h3 className="text-2xl font-bold mb-4 text-blue-900">EMI Payment Plan</h3>
              <p className="text-gray-700 mb-6">
                Make your education affordable with our flexible EMI options. Pay in monthly instalments with zero interest.
              </p>
              <div className="space-y-4 mb-6">
                <div className="bg-white rounded p-4">
                  <p className="font-semibold text-gray-800">3-Month EMI</p>
                  <p className="text-sm text-gray-600">For shorter programmes</p>
                </div>
                <div className="bg-white rounded p-4">
                  <p className="font-semibold text-gray-800">6-Month EMI</p>
                  <p className="text-sm text-gray-600">For 2-year programmes</p>
                </div>
                <div className="bg-white rounded p-4">
                  <p className="font-semibold text-gray-800">12-Month EMI</p>
                  <p className="text-sm text-gray-600">For 3-year programmes</p>
                </div>
              </div>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('openChat'))}
                className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Discuss EMI Options
              </button>
            </div>

            {/* Scholarships Section */}
            <div className="rounded-lg shadow p-8 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <h3 className="text-2xl font-bold mb-4 text-green-900">Scholarships & Aid</h3>
              <p className="text-gray-700 mb-6">
                We offer merit-based scholarships and financial aid to deserving students.
              </p>
              <div className="space-y-4 mb-6">
                <div className="bg-white rounded p-4">
                  <p className="font-semibold text-gray-800">Merit Scholarship</p>
                  <p className="text-sm text-gray-600">Up to 25% off tuition fees</p>
                </div>
                <div className="bg-white rounded p-4">
                  <p className="font-semibold text-gray-800">Women Empowerment</p>
                  <p className="text-sm text-gray-600">Special discounts for women students</p>
                </div>
                <div className="bg-white rounded p-4">
                  <p className="font-semibold text-gray-800">Corporate Partnerships</p>
                  <p className="text-sm text-gray-600">Employee discounts available</p>
                </div>
              </div>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('openChat'))}
                className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Check Your Eligibility
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Methods */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Payment Methods</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="text-xl font-bold mb-2">Credit/Debit Card</h3>
              <p className="text-gray-600 text-sm">Visa, MasterCard, American Express</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-4xl mb-4">🏦</div>
              <h3 className="text-xl font-bold mb-2">Bank Transfer</h3>
              <p className="text-gray-600 text-sm">Direct NEFT/RTGS to our account</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-bold mb-2">Digital Wallets</h3>
              <p className="text-gray-600 text-sm">Google Pay, PhonePe, Paytm</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">Is there any hidden cost?</h3>
              <p className="text-gray-700">No, the fees shown are all-inclusive. There are no hidden charges for admission, registration, or other services.</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">Can I pay in installments?</h3>
              <p className="text-gray-700">Yes, we offer flexible EMI options. You can pay in monthly, quarterly, or semester-wise instalments as per the programme duration.</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">Is refund possible if I discontinue?</h3>
              <p className="text-gray-700">Refund policy varies based on when you discontinue. Please contact our admissions team for detailed refund information.</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <h3 className="font-bold text-lg mb-2 text-blue-600">Are scholarship amounts fixed?</h3>
              <p className="text-gray-700">Scholarship amounts are merit-based and determined based on your academic profile, entrance assessment, and other criteria.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Need Help with Payment?</h2>
          <p className="text-lg mb-8 text-blue-100">
            Our financial advisors can help you choose the best payment plan and explore scholarship opportunities.
          </p>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('openChat'))}
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Chat with Financial Advisor
          </button>
        </div>
      </section>
    </div>
  );
}
