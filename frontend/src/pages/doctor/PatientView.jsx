import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorAPI } from '../../services/api';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';
import Modal from '../../components/common/Modal';
import { FiArrowLeft, FiPlus, FiCalendar, FiActivity, FiFileText } from 'react-icons/fi';

const statusColors = {
  Scheduled: 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function PatientView() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Modals state
  const [recordModal, setRecordModal] = useState(false);
  const [prescModal, setPrescModal] = useState(false);
  const [apptModal, setApptModal] = useState(false);

  // Forms
  const [recordForm, setRecordForm] = useState({ diagnosis: '', treatment: '', doctorNotes: '', diseases: '', symptoms: '' });
  const [prescForm, setPrescForm] = useState({ medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '', reminderTimes: [] }], notes: '' });
  const [apptForm, setApptForm] = useState({ appointmentDate: '', timeSlot: '', reason: '', location: '' });

  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    doctorAPI.getPatientData(patientId)
      .then((res) => setData(res.data.data))
      .catch(() => { toast.error('Failed to load patient data'); navigate('/doctor/search-patient'); })
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, [patientId]);

  const handleAddRecord = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await doctorAPI.addMedicalRecord({
        patientId,
        diagnosis: recordForm.diagnosis,
        treatment: recordForm.treatment,
        doctorNotes: recordForm.doctorNotes,
        diseases: recordForm.diseases.split(',').map((d) => d.trim()).filter(Boolean),
        symptoms: recordForm.symptoms.split(',').map((s) => s.trim()).filter(Boolean),
      });
      toast.success('Medical record added!');
      setRecordModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add record');
    } finally {
      setSaving(false);
    }
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await doctorAPI.addPrescription({ patientId, ...prescForm });
      toast.success('Prescription added!');
      setPrescModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add prescription');
    } finally {
      setSaving(false);
    }
  };

  const handleScheduleAppt = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await doctorAPI.scheduleAppointment({ patientId, ...apptForm });
      toast.success('Appointment scheduled!');
      setApptModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner size="lg" className="h-64" />;
  if (!data) return null;

  const { user, profile, healthCard, records, prescriptions, appointments, reports } = data;
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'records', label: `Records (${records?.length || 0})` },
    { id: 'prescriptions', label: `Prescriptions (${prescriptions?.length || 0})` },
    { id: 'appointments', label: `Appointments (${appointments?.length || 0})` },
    { id: 'reports', label: `Reports (${reports?.length || 0})` },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <FiArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
          <p className="text-gray-500 text-sm">{healthCard?.cardNumber}</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={() => setRecordModal(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 text-sm">
          <FiPlus size={16} /> Add Record
        </button>
        <button onClick={() => setPrescModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 text-sm">
          <FiPlus size={16} /> Prescribe
        </button>
        <button onClick={() => setApptModal(true)} className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 text-sm">
          <FiCalendar size={16} /> Schedule Appointment
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl flex-wrap">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-fit py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Patient Information</h3>
            <div className="space-y-3">
              {[
                { label: 'Age', value: profile?.age },
                { label: 'Gender', value: profile?.gender },
                { label: 'Blood Group', value: profile?.bloodGroup },
                { label: 'Phone', value: profile?.phone },
              ].map(({ label, value }) => value ? (
                <div key={label} className="flex justify-between py-2 border-b border-gray-50">
                  <span className="text-gray-500 text-sm">{label}</span>
                  <span className="font-semibold text-gray-900 text-sm">{value}</span>
                </div>
              ) : null)}
            </div>
          </div>
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">🚨 Emergency Info</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500">Emergency Contact</p>
                <p className="font-semibold">{profile?.emergencyContact?.name || '—'}</p>
                <p className="text-sm text-gray-600">{profile?.emergencyContact?.phone}</p>
              </div>
              {profile?.allergies?.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Allergies</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.allergies.map((a, i) => (
                      <span key={i} className="badge bg-yellow-100 text-yellow-800 text-xs">{a}</span>
                    ))}
                  </div>
                </div>
              )}
              {profile?.chronicDiseases?.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Chronic Diseases</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.chronicDiseases.map((d, i) => (
                      <span key={i} className="badge bg-red-100 text-red-800 text-xs">{d}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="space-y-4">
          {records?.length === 0 ? <div className="card text-center py-8 text-gray-400">No records yet</div> :
            records?.map((rec) => (
              <div key={rec._id} className="card border border-gray-100">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiActivity className="text-primary-600" size={16} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{rec.diagnosis || 'General Visit'}</h4>
                    <p className="text-xs text-gray-500">{new Date(rec.visitDate).toLocaleDateString('en-IN')}</p>
                    {rec.treatment && <p className="text-sm text-gray-700 mt-1">{rec.treatment}</p>}
                    {rec.doctorNotes && <p className="text-sm text-gray-500 mt-1 italic">"{rec.doctorNotes}"</p>}
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          {prescriptions?.length === 0 ? <div className="card text-center py-8 text-gray-400">No prescriptions yet</div> :
            prescriptions?.map((p) => (
              <div key={p._id} className="card">
                <div className="flex justify-between mb-3">
                  <div>
                    <p className="font-semibold text-gray-900">{new Date(p.createdAt).toLocaleDateString('en-IN')}</p>
                    <p className="text-xs text-gray-500">{p.medicines?.length} medicine(s)</p>
                  </div>
                  <span className={`badge text-xs ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {p.isActive ? 'Active' : 'Expired'}
                  </span>
                </div>
                <div className="space-y-2">
                  {p.medicines?.map((med, i) => (
                    <div key={i} className="bg-blue-50 rounded-lg p-3 text-sm">
                      <p className="font-semibold text-gray-900">💊 {med.name}</p>
                      <p className="text-gray-600">{med.dosage} · {med.frequency} · {med.duration}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="space-y-4">
          {appointments?.length === 0 ? <div className="card text-center py-8 text-gray-400">No appointments yet</div> :
            appointments?.map((appt) => (
              <div key={appt._id} className="card border border-gray-100">
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{appt.reason || 'Consultation'}</p>
                    <p className="text-sm text-gray-500">{new Date(appt.appointmentDate).toLocaleDateString('en-IN')} · {appt.timeSlot}</p>
                    {appt.location && <p className="text-xs text-gray-400">{appt.location}</p>}
                  </div>
                  <span className={`badge text-xs h-fit ${statusColors[appt.status]}`}>{appt.status}</span>
                </div>
              </div>
            ))}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports?.length === 0 ? <div className="card text-center py-8 text-gray-400 col-span-3">No reports yet</div> :
            reports?.map((rep) => (
              <div key={rep._id} className="card border border-gray-100">
                <p className="font-semibold text-gray-900 mb-1">{rep.title}</p>
                <p className="text-xs text-gray-500 mb-3">{rep.reportType} · {new Date(rep.createdAt).toLocaleDateString('en-IN')}</p>
                <a href={rep.fileUrl} target="_blank" rel="noopener noreferrer"
                  className="btn-secondary text-sm w-full text-center block">View Report</a>
              </div>
            ))}
        </div>
      )}

      {/* Add Record Modal */}
      <Modal isOpen={recordModal} onClose={() => setRecordModal(false)} title="Add Medical Record">
        <form onSubmit={handleAddRecord} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Diagnosis *</label>
            <input type="text" className="input-field" value={recordForm.diagnosis}
              onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
              placeholder="Primary diagnosis" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Symptoms (comma-separated)</label>
            <input type="text" className="input-field" value={recordForm.symptoms}
              onChange={(e) => setRecordForm({ ...recordForm, symptoms: e.target.value })}
              placeholder="Fever, Headache, Cough" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Diseases (comma-separated)</label>
            <input type="text" className="input-field" value={recordForm.diseases}
              onChange={(e) => setRecordForm({ ...recordForm, diseases: e.target.value })}
              placeholder="Flu, Hypertension" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Treatment</label>
            <textarea className="input-field" rows={2} value={recordForm.treatment}
              onChange={(e) => setRecordForm({ ...recordForm, treatment: e.target.value })}
              placeholder="Treatment plan..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Doctor Notes</label>
            <textarea className="input-field" rows={2} value={recordForm.doctorNotes}
              onChange={(e) => setRecordForm({ ...recordForm, doctorNotes: e.target.value })}
              placeholder="Additional notes..." />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setRecordModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Prescription Modal */}
      <Modal isOpen={prescModal} onClose={() => setPrescModal(false)} title="Add Prescription" size="lg">
        <form onSubmit={handleAddPrescription} className="space-y-4">
          {prescForm.medicines.map((med, i) => (
            <div key={i} className="bg-blue-50 rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Medicine Name *</label>
                  <input type="text" className="input-field text-sm" value={med.name}
                    onChange={(e) => {
                      const m = [...prescForm.medicines];
                      m[i].name = e.target.value;
                      setPrescForm({ ...prescForm, medicines: m });
                    }} placeholder="e.g., Paracetamol" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Dosage</label>
                  <input type="text" className="input-field text-sm" value={med.dosage}
                    onChange={(e) => {
                      const m = [...prescForm.medicines];
                      m[i].dosage = e.target.value;
                      setPrescForm({ ...prescForm, medicines: m });
                    }} placeholder="e.g., 500mg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Frequency</label>
                  <input type="text" className="input-field text-sm" value={med.frequency}
                    onChange={(e) => {
                      const m = [...prescForm.medicines];
                      m[i].frequency = e.target.value;
                      setPrescForm({ ...prescForm, medicines: m });
                    }} placeholder="Twice daily" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Duration</label>
                  <input type="text" className="input-field text-sm" value={med.duration}
                    onChange={(e) => {
                      const m = [...prescForm.medicines];
                      m[i].duration = e.target.value;
                      setPrescForm({ ...prescForm, medicines: m });
                    }} placeholder="7 days" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Instructions</label>
                <input type="text" className="input-field text-sm" value={med.instructions}
                  onChange={(e) => {
                    const m = [...prescForm.medicines];
                    m[i].instructions = e.target.value;
                    setPrescForm({ ...prescForm, medicines: m });
                  }} placeholder="After meals, with water" />
              </div>
            </div>
          ))}
          <button type="button" onClick={() =>
            setPrescForm({ ...prescForm, medicines: [...prescForm.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '', reminderTimes: [] }] })}
            className="w-full py-2 border-2 border-dashed border-blue-300 text-blue-600 rounded-xl hover:border-blue-400 transition-colors text-sm">
            + Add Another Medicine
          </button>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea className="input-field" rows={2} value={prescForm.notes}
              onChange={(e) => setPrescForm({ ...prescForm, notes: e.target.value })}
              placeholder="Additional instructions..." />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setPrescModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Prescription'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Schedule Appointment Modal */}
      <Modal isOpen={apptModal} onClose={() => setApptModal(false)} title="Schedule Appointment">
        <form onSubmit={handleScheduleAppt} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date *</label>
            <input type="date" className="input-field" value={apptForm.appointmentDate}
              onChange={(e) => setApptForm({ ...apptForm, appointmentDate: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Time Slot</label>
            <input type="text" className="input-field" value={apptForm.timeSlot}
              onChange={(e) => setApptForm({ ...apptForm, timeSlot: e.target.value })}
              placeholder="e.g., 10:00 AM" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Reason</label>
            <input type="text" className="input-field" value={apptForm.reason}
              onChange={(e) => setApptForm({ ...apptForm, reason: e.target.value })}
              placeholder="Follow-up, Consultation..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
            <input type="text" className="input-field" value={apptForm.location}
              onChange={(e) => setApptForm({ ...apptForm, location: e.target.value })}
              placeholder="Hospital / Clinic name" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setApptModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg disabled:opacity-50">
              {saving ? 'Scheduling...' : 'Schedule Appointment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
