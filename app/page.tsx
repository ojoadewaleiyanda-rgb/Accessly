import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            <div className="lg:w-1/2 mb-10 lg:mb-0">
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                See a problem? Let's get it addressed.
              </h1>
              <p className="text-xl mb-8 text-navy-100 max-w-2xl">
                Report public infrastructure and environmental issues in Kwara State. 
                Accessly helps you document problems, identify the right government agency 
                and follow up on your complaint.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a 
                  href="/report" 
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition duration-300 text-center"
                >
                  Report an Issue
                </a>
                <a 
                  href="/track" 
                  className="bg-transparent hover:bg-navy-800 text-white font-bold py-3 px-8 border-2 border-white rounded-lg transition duration-300 text-center"
                >
                  Track a Complaint
                </a>
              </div>
            </div>
            <div className="lg:w-1/2 flex justify-center">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-96 flex items-center justify-center">
                <span className="text-gray-500">Community Problem Reporting Visual</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Common Issues Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-navy-900 mb-12">Common Issues Reported</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
              <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-red-600 font-bold text-xl">🚗</span>
              </div>
              <h3 className="text-lg font-semibold text-navy-900">Damaged Roads</h3>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 font-bold text-xl">💧</span>
              </div>
              <h3 className="text-lg font-semibold text-navy-900">Blocked Drainage</h3>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-yellow-600 font-bold text-xl">🗑️</span>
              </div>
              <h3 className="text-lg font-semibold text-navy-900">Waste and Refuse</h3>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-orange-600 font-bold text-xl">💡</span>
              </div>
              <h3 className="text-lg font-semibold text-navy-900">Broken Streetlights</h3>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
              <div className="bg-cyan-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-cyan-600 font-bold text-xl">🚰</span>
              </div>
              <h3 className="text-lg font-semibold text-navy-900">Burst Water Pipes</h3>
            </div>
          </div>
        </div>
      </section>
      {/* How It Works Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-navy-900 mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 font-bold text-xl">1</span>
              </div>
              <h3 className="text-xl font-semibold text-navy-900 mb-2">Report the Issue</h3>
              <p className="text-gray-600">Document the problem with photos and location details</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 font-bold text-xl">2</span>
              </div>
              <h3 className="text-xl font-semibold text-navy-900 mb-2">Confirm Location</h3>
              <p className="text-gray-600">Verify the exact location and provide evidence</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 font-bold text-xl">3</span>
              </div>
              <h3 className="text-xl font-semibold text-navy-900 mb-2">Identify Agency</h3>
              <p className="text-gray-600">Accessly helps identify the responsible government agency</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 font-bold text-xl">4</span>
              </div>
              <h3 className="text-xl font-semibold text-navy-900 mb-2">Follow Progress</h3>
              <p className="text-gray-600">Review your complaint and follow its progress</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-navy-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-navy-900 mb-4">Your Voice, Your Control</h2>
            <p className="text-lg text-gray-700 mb-6">
              You remain in complete control of your complaints. Accessly helps you organize and 
              present your concerns effectively, but you review and approve all messages before 
              they are submitted. Your privacy and consent are paramount.
            </p>
            <div className="flex justify-center">
              <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
                Secure • Transparent • Resident-Controlled
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 bg-gradient-to-r from-navy-800 to-navy-900 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Your community deserves attention.</h2>
          <p className="text-xl mb-8 text-navy-100">Start by reporting what you see.</p>
          <a 
            href="/report" 
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-12 rounded-lg transition duration-300 inline-block"
          >
            Report an Issue Now
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-navy-300">
            Accessly - Helping Kwara State residents make their communities better.
          </p>
          <p className="text-navy-400 text-sm mt-2">
            Not officially affiliated with Kwara State Government.
          </p>
        </div>
      </footer>
    </div>
  );
}
