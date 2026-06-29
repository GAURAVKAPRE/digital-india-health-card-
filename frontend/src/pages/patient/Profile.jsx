import { useEffect, useState } from 'react';
import { patientAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import { FiEdit2, FiSave, FiX, FiUpload } from 'react-icons/fi';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const genders = ['Male', 'Female', 'Other'];

export default function PatientProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [allergyInput, setAllergyInput] = useState('');
  const [diseaseInput, setDiseaseInput] = useState('');

  useEffect(() => {
    patientAPI.getProfile()
      .then((res) => {
        setProfile(res.data.data);
        setForm(res.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await patientAPI.updateProfile(form);
      setProfile(res.data.data);
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (path, value) => {
    setForm((prev) => {
      const keys = path.split('.');
      if (keys.length === 1) return { ...prev, [path]: value };
      return {
        ...prev,
        [keys[0]]: { ...(prev[keys[0]] || {}), [keys[1]]: value },
      };
    });
  };

  const addAllergy = () => {
    if (!allergyInput.trim()) return;
    const allergies = [...(form.allergies || []), allergyInput.trim()];
    setForm({ ...form, allergies });
    setAllergyInput('');
  };

  const removeAllergy = (i) => {
    setForm({ ...form, allergies: form.allergies.filter((_, idx) => idx !== i) });
  };

  const addDisease = () => {
    if (!diseaseInput.trim()) return;
    const chronicDiseases = [...(form.chronicDiseases || []), diseaseInput.trim()];
    setForm({ ...form, chronicDiseases });
    setDiseaseInput('');
  };

  const removeDisease = (i) => {
    setForm({ ...form, chronicDiseases: form.chronicDiseases.filter((_, idx) => idx !== i) });
  };

  if (loading) return <Spinner size="lg" className="h-64" />;

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal and medical information"
        actions={
          editing ? (
            <div className="flex gap-2">
              <button onClick={() => { setEditing(false); setForm(profile); }} className="btn-secondary flex items-center gap-2">
                <FiX size={16} /> Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                <FiSave size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)} className="btn-primary flex items-center gap-2">
              <FiEdit2 size={16} /> Edit Profile
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Avatar card */}
        <div className="card flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-3xl overflow-hidden mb-4">
            {profile?.avatar ? (
              <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0).toUpperCase()
            )}
          </div>
          <h2 className="font-bold text-gray-900 text-xl">{user?.name}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          {profile?.bloodGroup && (
            <span className="mt-2 badge bg-red-100 text-red-700 text-sm px-3 py-1">
              🩸 {profile.bloodGroup}
            </span>
          )}
        </div>

        {/* Profile form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Basic Info */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Date of Birth</label>
                {editing ? (
                  <input type="date" className="input-field" value={form.dateOfBirth?.substring(0, 10) || ''}
                    onChange={(e) => handleChange('dateOfBirth', e.target.value)} />
                ) : (
                  <p className="text-gray-900 font-medium">
                    {profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString('en-IN') : '—'}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Age</label>
                {editing ? (
                  <input type="number" className="input-field" value={form.age || ''}
                    onChange={(e) => handleChange('age', e.target.value)} placeholder="Age" />
                ) : (
                  <p className="text-gray-900 font-medium">{profile?.age || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Gender</label>
                {editing ? (
                  <select className="input-field" value={form.gender || ''}
                    onChange={(e) => handleChange('gender', e.target.value)}>
                    <option value="">Select</option>
                    {genders.map((g) => <option key={g}>{g}</option>)}
                  </select>
                ) : (
                  <p className="text-gray-900 font-medium">{profile?.gender || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Blood Group</label>
                {editing ? (
                  <select className="input-field" value={form.bloodGroup || ''}
                    onChange={(e) => handleChange('bloodGroup', e.target.value)}>
                    <option value="">Select</option>
                    {bloodGroups.map((bg) => <option key={bg}>{bg}</option>)}
                  </select>
                ) : (
                  <p className="text-gray-900 font-medium">{profile?.bloodGroup || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Phone</label>
                {editing ? (
                  <input type="tel" className="input-field" value={form.phone || ''}
                    onChange={(e) => handleChange('phone', e.target.value)} placeholder="Phone number" />
                ) : (
                  <p className="text-gray-900 font-medium">{profile?.phone || '—'}</p>
                )}
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Address</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['street', 'city', 'state', 'pincode'].map((field) => (
                <div key={field}>
                  <label className="block text-sm text-gray-600 mb-1 capitalize">{field}</label>
                  {editing ? (
                    <input type="text" className="input-field"
                      value={form.address?.[field] || ''}
                      onChange={(e) => handleChange(`address.${field}`, e.target.value)}
                      placeholder={field.charAt(0).toUpperCase() + field.slice(1)} />
                  ) : (
                    <p className="text-gray-900 font-medium">{profile?.address?.[field] || '—'}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">🚨 Emergency Contact</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['name', 'phone', 'relation'].map((field) => (
                <div key={field}>
                  <label className="block text-sm text-gray-600 mb-1 capitalize">{field}</label>
                  {editing ? (
                    <input type="text" className="input-field"
                      value={form.emergencyContact?.[field] || ''}
                      onChange={(e) => handleChange(`emergencyContact.${field}`, e.target.value)}
                      placeholder={field.charAt(0).toUpperCase() + field.slice(1)} />
                  ) : (
                    <p className="text-gray-900 font-medium">{profile?.emergencyContact?.[field] || '—'}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Allergies */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">⚠️ Allergies</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {(editing ? form.allergies : profile?.allergies || []).map((a, i) => (
                <span key={i} className="badge bg-yellow-100 text-yellow-800 px-3 py-1 text-sm flex items-center gap-1">
                  {a}
                  {editing && (
                    <button onClick={() => removeAllergy(i)} className="ml-1 text-yellow-600 hover:text-red-600">
                      <FiX size={12} />
                    </button>
                  )}
                </span>
              ))}
              {!(editing ? form.allergies : profile?.allergies || []).length && (
                <p className="text-gray-400 text-sm">No allergies recorded</p>
              )}
            </div>
            {editing && (
              <div className="flex gap-2">
                <input type="text" className="input-field flex-1" value={allergyInput}
                  onChange={(e) => setAllergyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addAllergy()}
                  placeholder="Add allergy (press Enter)" />
                <button onClick={addAllergy} className="btn-secondary px-3">Add</button>
              </div>
            )}
          </div>

          {/* Chronic Diseases */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">🏥 Chronic Diseases</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {(editing ? form.chronicDiseases : profile?.chronicDiseases || []).map((d, i) => (
                <span key={i} className="badge bg-red-100 text-red-800 px-3 py-1 text-sm flex items-center gap-1">
                  {d}
                  {editing && (
                    <button onClick={() => removeDisease(i)} className="ml-1 hover:text-red-900">
                      <FiX size={12} />
                    </button>
                  )}
                </span>
              ))}
              {!(editing ? form.chronicDiseases : profile?.chronicDiseases || []).length && (
                <p className="text-gray-400 text-sm">No chronic diseases recorded</p>
              )}
            </div>
            {editing && (
              <div className="flex gap-2">
                <input type="text" className="input-field flex-1" value={diseaseInput}
                  onChange={(e) => setDiseaseInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addDisease()}
                  placeholder="Add chronic disease (press Enter)" />
                <button onClick={addDisease} className="btn-secondary px-3">Add</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
