import { Link } from 'react-router-dom';

const features = [
  { icon: '🏥', title: 'Digital Health Card', desc: 'Unique EHC ID with QR code for instant access' },
  { icon: '📋', title: 'Medical Records', desc: 'Complete health history in one secure place' },
  { icon: '🤖', title: 'AI Disease Prediction', desc: 'Google Gemini AI analyzes your symptoms' },
  { icon: '💊', title: 'Medication Reminders', desc: 'Never miss a dose with email reminders' },
  { icon: '📄', title: 'Report Upload', desc: 'Store PDFs and images with AI analysis' },
  { icon: '🚨', title: 'Emergency Access', desc: 'Critical info via QR scan in emergencies' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="india-flag-stripe rounded w-8" />
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-lg">🏥</span>
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">Digital India</p>
            <p className="text-xs text-primary-600">E-Health Card Portal</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link to="/login" className="btn-secondary text-sm py-2">Login</Link>
          <Link to="/register/patient" className="btn-primary text-sm py-2">Register</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-12 text-center">
        <div className="india-flag-stripe rounded-xl mb-8 max-w-xs mx-auto" />
        <span className="inline-block bg-primary-100 text-primary-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
          🇮🇳 Government of India Initiative
        </span>
        <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
          Your Health,<br />
          <span className="text-primary-600">Digitized</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          One card, all your health records. Secure, instant, and always accessible.
          Built for the modern India.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register/patient"
            className="btn-primary py-4 px-8 text-lg rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            Register as Patient 🏥
          </Link>
          <Link to="/register/doctor"
            className="py-4 px-8 text-lg rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all">
            Register as Doctor 👨‍⚕️
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Everything you need</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card hover:shadow-card-hover transition-shadow text-center group">
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform inline-block">{f.icon}</div>
              <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 text-center text-gray-500 text-sm">
        <p>© 2024 Digital India E-Health Card Portal. Government of India Initiative.</p>
        <p className="mt-1">🔒 Secured with JWT Authentication & End-to-End Encryption</p>
      </footer>
    </div>
  );
}
