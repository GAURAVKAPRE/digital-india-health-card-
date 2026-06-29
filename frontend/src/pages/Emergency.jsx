import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { emergencyAPI } from '../services/api';
import Spinner from '../components/common/Spinner';

export default function Emergency() {
  const { qrToken } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    emergencyAPI.getInfo(qrToken)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Invalid QR code'))
      .finally(() => setLoading(false));
  }, [qrToken]);

  if (loading) return (
    <div className="min-h-screen bg-red-50 flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
      <div className="text-center">
        <span className="text-6xl block mb-4">⚠️</span>
        <h1 className="text-2xl font-bold text-red-800 mb-2">Invalid QR Code</h1>
        <p className="text-red-600">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="india-flag-stripe rounded-lg mb-4" />
          <h1 className="text-white font-bold text-2xl">🚨 EMERGENCY</h1>
          <p className="text-red-200 text-sm">Digital India E-Health Card</p>
        </div>

        {/* Patient info card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-red-600 px-6 py-4">
            <h2 className="text-white font-bold text-xl">{data?.patientName}</h2>
            <p className="text-red-200 text-sm font-mono">{data?.cardNumber}</p>
          </div>

          <div className="p-6 space-y-4">
            {/* Blood Group - Most Important */}
            <div className="text-center bg-red-50 rounded-xl p-4 border-2 border-red-200">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Blood Group</p>
              <p className="text-5xl font-black text-red-600">{data?.bloodGroup || 'Unknown'}</p>
            </div>

            {/* Emergency Contact */}
            {data?.emergencyContact?.name && (
              <div className="bg-orange-50 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">🆘 Emergency Contact</p>
                <p className="font-bold text-gray-900 text-lg">{data.emergencyContact.name}</p>
                {data.emergencyContact.phone && (
                  <a href={`tel:${data.emergencyContact.phone}`}
                    className="flex items-center gap-2 mt-2 bg-green-600 text-white rounded-xl py-2.5 px-4 font-semibold text-center justify-center hover:bg-green-700 transition-colors">
                    📞 Call {data.emergencyContact.phone}
                  </a>
                )}
                {data.emergencyContact.relation && (
                  <p className="text-xs text-gray-500 mt-1 text-center">{data.emergencyContact.relation}</p>
                )}
              </div>
            )}

            {/* Allergies */}
            {data?.allergies?.length > 0 && (
              <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4">
                <p className="text-xs font-semibold text-yellow-700 uppercase mb-2">⚠️ ALLERGIES</p>
                <div className="flex flex-wrap gap-2">
                  {data.allergies.map((a, i) => (
                    <span key={i} className="bg-yellow-200 text-yellow-800 rounded-full px-3 py-1 text-sm font-semibold">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Chronic Diseases */}
            {data?.chronicDiseases?.length > 0 && (
              <div className="bg-purple-50 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Chronic Conditions</p>
                <div className="flex flex-wrap gap-2">
                  {data.chronicDiseases.map((d, i) => (
                    <span key={i} className="badge bg-purple-100 text-purple-800 text-sm px-2 py-0.5">{d}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
            <p className="text-xs text-gray-500 text-center mb-2">{data?.note}</p>
            <Link to="/login"
              className="block w-full text-center bg-primary-600 text-white rounded-xl py-2.5 font-semibold hover:bg-primary-700 transition-colors text-sm">
              Doctor Login for Full Records
            </Link>
          </div>
        </div>

        <p className="text-center text-red-200 text-xs mt-4">
          🔒 Powered by Digital India E-Health Portal
        </p>
      </div>
    </div>
  );
}
