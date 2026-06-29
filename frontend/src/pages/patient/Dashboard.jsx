import { useEffect, useState } from 'react';
import { patientAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import { FiActivity, FiFileText, FiCalendar, FiAlertCircle } from 'react-icons/fi';
import { GiMedicines } from 'react-icons/gi';
import { format } from 'date-fns';

function formatDate(dateStr) {
  try { return format(new Date(dateStr), 'dd MMM yyyy'); } catch { return dateStr; }
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientAPI.getDashboard()
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" className="h-64" />;

  const stats = data?.stats || {};
  const appointments = data?.upcomingAppointments || [];
  const records = data?.recentRecords || [];

  return (
    <div>
      {/* Welcome banner */}
      <div className="health-card-gradient rounded-2xl p-6 mb-6 text-white">
        <p className="text-blue-100 text-sm font-medium">Good day,</p>
        <h1 className="text-2xl font-bold mt-1">{user?.name} 👋</h1>
        <p className="text-blue-100 text-sm mt-2">
          Your health dashboard is up to date. Stay healthy!
        </p>
        <div className="india-flag-stripe rounded mt-4 opacity-60" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Medical Records" value={stats.records || 0} icon={FiActivity} color="blue" />
        <StatCard title="Active Prescriptions" value={stats.activePrescriptions || 0} icon={GiMedicines} color="green" />
        <StatCard title="Uploaded Reports" value={stats.reports || 0} icon={FiFileText} color="purple" />
        <StatCard title="Appointments" value={stats.upcomingAppointments || 0} icon={FiCalendar} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiCalendar className="text-primary-600" /> Upcoming Appointments
          </h2>
          {appointments.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No upcoming appointments</p>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div key={appt._id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Dr. {appt.doctor?.name}</p>
                    <p className="text-xs text-gray-500">{appt.reason || 'General Consultation'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary-600">{formatDate(appt.appointmentDate)}</p>
                    <p className="text-xs text-gray-500">{appt.timeSlot}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Medical Records */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiActivity className="text-primary-600" /> Recent Medical Records
          </h2>
          {records.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No medical records yet</p>
          ) : (
            <div className="space-y-3">
              {records.map((rec) => (
                <div key={rec._id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiActivity className="text-primary-600" size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">
                      {rec.diagnosis || 'General Visit'}
                    </p>
                    <p className="text-xs text-gray-500">Dr. {rec.doctor?.name} · {formatDate(rec.visitDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Health tip */}
      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex gap-3">
        <FiAlertCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
        <p className="text-sm text-amber-800">
          <strong>Health Tip:</strong> Keep your profile updated with current allergies and emergency contacts
          so doctors can provide better care in emergencies.
        </p>
      </div>
    </div>
  );
}
