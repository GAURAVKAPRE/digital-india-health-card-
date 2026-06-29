import { useEffect, useState } from 'react';
import { doctorAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import toast from 'react-hot-toast';
import { FiCalendar, FiClock, FiMapPin, FiCheck, FiX } from 'react-icons/fi';

const statusColors = {
  Scheduled: 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchAppointments = () => {
    // Reuse doctor dashboard data for appointments
    doctorAPI.getDashboard()
      .then((res) => {
        // We need a dedicated endpoint, but for now let's use a workaround
        // via patient view - for now show upcoming from dashboard
        setAppointments(res.data.data.upcomingAppointments || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(fetchAppointments, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await doctorAPI.updateAppointment(id, { status });
      toast.success(`Appointment ${status.toLowerCase()}`);
      fetchAppointments();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  if (loading) return <Spinner size="lg" className="h-64" />;

  return (
    <div>
      <PageHeader title="Appointments" subtitle="Manage your patient appointments" />

      {appointments.length === 0 ? (
        <div className="card text-center py-12">
          <FiCalendar size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No appointments found</p>
          <p className="text-sm text-gray-400 mt-1">Schedule appointments from the patient profile</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appt) => (
            <div key={appt._id} className="card border border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FiCalendar className="text-emerald-600" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{appt.patient?.name}</h3>
                    <p className="text-sm text-gray-600">{appt.reason || 'General Consultation'}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <FiCalendar size={12} />
                        {new Date(appt.appointmentDate).toLocaleDateString('en-IN', {
                          weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                        })}
                      </span>
                      {appt.timeSlot && (
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <FiClock size={12} /> {appt.timeSlot}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge text-xs px-3 py-1 ${statusColors[appt.status]}`}>{appt.status}</span>
                  {appt.status === 'Scheduled' && (
                    <div className="flex gap-1">
                      <button onClick={() => handleStatusUpdate(appt._id, 'Completed')}
                        className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors" title="Mark Completed">
                        <FiCheck size={14} />
                      </button>
                      <button onClick={() => handleStatusUpdate(appt._id, 'Cancelled')}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors" title="Cancel">
                        <FiX size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
