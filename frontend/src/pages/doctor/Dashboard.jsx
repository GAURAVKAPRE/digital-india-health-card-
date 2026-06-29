import { useEffect, useState } from 'react';
import { doctorAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import { FiUsers, FiActivity, FiCalendar } from 'react-icons/fi';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorAPI.getDashboard()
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
      <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-2xl p-6 mb-6 text-white">
        <p className="text-emerald-100 text-sm">Doctor Dashboard</p>
        <h1 className="text-2xl font-bold mt-1">Dr. {user?.name} 👨‍⚕️</h1>
        <p className="text-emerald-100 text-sm mt-2">Manage your patients and appointments</p>
        <div className="india-flag-stripe rounded mt-4 opacity-60" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard title="Total Patients" value={stats.totalPatients || 0} icon={FiUsers} color="green" />
        <StatCard title="Medical Records" value={stats.totalRecords || 0} icon={FiActivity} color="blue" />
        <StatCard title="Upcoming Appointments" value={stats.upcomingAppointments || 0} icon={FiCalendar} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiCalendar className="text-emerald-600" /> Upcoming Appointments
          </h2>
          {appointments.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No upcoming appointments</p>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div key={appt._id} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{appt.patient?.name}</p>
                    <p className="text-xs text-gray-500">{appt.reason || 'Consultation'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-600">
                      {new Date(appt.appointmentDate).toLocaleDateString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-500">{appt.timeSlot}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiActivity className="text-emerald-600" /> Recent Records Added
          </h2>
          {records.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No records added yet</p>
          ) : (
            <div className="space-y-3">
              {records.map((rec) => (
                <div key={rec._id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiActivity className="text-emerald-600" size={14} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{rec.diagnosis || 'General Visit'}</p>
                    <p className="text-xs text-gray-500">{rec.patient?.name} · {new Date(rec.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
