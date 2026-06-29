import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorAPI } from '../../services/api';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Spinner from '../../components/common/Spinner';
import { FiSearch, FiUser, FiArrowRight } from 'react-icons/fi';

export default function SearchPatient() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) { toast.error('Enter a card number'); return; }
    setLoading(true);
    setResult(null);
    try {
      const res = await doctorAPI.searchPatient({ cardNumber: query.trim() });
      setResult(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Patient not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Search Patient"
        subtitle="Find a patient using their E-Health Card ID"
      />

      <div className="max-w-xl">
        <div className="card mb-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                className="input-field pl-10"
                placeholder="Enter Card Number (e.g., EHC-2024-123456)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button type="submit" disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 rounded-lg transition-colors disabled:opacity-50">
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>

        {loading && <Spinner size="lg" className="py-8" />}

        {result && (
          <div className="card border border-emerald-200">
            <h3 className="font-semibold text-gray-900 mb-4">Patient Found</h3>
            <div className="flex items-start gap-4 mb-4">
              <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center text-primary-700 font-bold text-xl flex-shrink-0">
                {result.patient?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{result.patient?.name}</h4>
                <p className="text-gray-500 text-sm">{result.patient?.email}</p>
                <p className="text-xs font-mono text-gray-400 mt-1">{result.healthCard?.cardNumber}</p>
              </div>
            </div>

            {result.profile && (
              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                {result.profile.bloodGroup && (
                  <div className="bg-red-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Blood Group</p>
                    <p className="font-bold text-red-700">{result.profile.bloodGroup}</p>
                  </div>
                )}
                {result.profile.age && (
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Age</p>
                    <p className="font-bold text-blue-700">{result.profile.age} years</p>
                  </div>
                )}
                {result.profile.gender && (
                  <div className="bg-purple-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Gender</p>
                    <p className="font-bold text-purple-700">{result.profile.gender}</p>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => navigate(`/doctor/patient/${result.patient._id}`)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              View Full Profile <FiArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
