import { useEffect, useState } from 'react';
import { doctorAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import { FiEdit2, FiSave, FiX } from 'react-icons/fi';

export default function DoctorProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    doctorAPI.getProfile()
      .then((res) => { setProfile(res.data.data); setForm(res.data.data || {}); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await doctorAPI.updateProfile(form);
      setProfile(res.data.data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner size="lg" className="h-64" />;

  return (
    <div>
      <PageHeader
        title="Doctor Profile"
        subtitle="Manage your professional information"
        actions={
          editing ? (
            <div className="flex gap-2">
              <button onClick={() => { setEditing(false); setForm(profile); }} className="btn-secondary flex items-center gap-2">
                <FiX size={16} /> Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2">
                <FiSave size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2">
              <FiEdit2 size={16} /> Edit Profile
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-3xl mb-4">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <h2 className="font-bold text-gray-900 text-xl">Dr. {user?.name}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          {profile?.specialization && (
            <span className="mt-2 badge bg-emerald-100 text-emerald-700 text-sm px-3 py-1">
              {profile.specialization}
            </span>
          )}
          {profile?.isVerified && (
            <span className="mt-2 badge bg-blue-100 text-blue-700 text-xs">✓ Verified Doctor</span>
          )}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Professional Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Specialization', key: 'specialization' },
                { label: 'License Number', key: 'licenseNumber' },
                { label: 'Hospital / Clinic', key: 'hospital' },
                { label: 'Experience (years)', key: 'experience', type: 'number' },
                { label: 'Phone', key: 'phone' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-sm text-gray-600 mb-1">{label}</label>
                  {editing ? (
                    <input type={type || 'text'} className="input-field"
                      value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      placeholder={label} />
                  ) : (
                    <p className="text-gray-900 font-medium">{profile?.[key] || '—'}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-2">License Number</h3>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <p className="text-lg font-mono font-bold text-emerald-800">
                {profile?.licenseNumber || 'Not set'}
              </p>
              <p className="text-xs text-emerald-600 mt-1">Medical Council of India Registration</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
