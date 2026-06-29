import { useEffect, useState } from 'react';
import { patientAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import { FiCalendar, FiClock, FiMapPin } from 'react-icons/fi';

const statusColors = {
  Scheduled: 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    patientAPI.getAppointments()
      .then((res) => setAppointments(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  if (loading) return <Spinner size="lg" className="h-64" />;

  return (
    <div>
      <PageHeader title="Appointments" subtitle="View all your appointments" />

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'Scheduled', 'Completed', 'Cancelled'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <FiCalendar size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((appt) => (
            <div key={appt._id} className="card border border-gray-100 hover:border-primary-200 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FiCalendar className="text-primary-600" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {appt.reason || 'General Consultation'}
                    </h3>
                    <p className="text-sm text-gray-500">Dr. {appt.doctor?.name}</p>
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
                      {appt.location && (
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <FiMapPin size={12} /> {appt.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {appt.isFollowUp && (
                    <span className="badge bg-purple-100 text-purple-700 text-xs">Follow-up</span>
                  )}
                  <span className={`badge text-xs px-3 py-1 ${statusColors[appt.status]}`}>
                    {appt.status}
                  </span>
                </div>
              </div>
              {appt.notes && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-sm text-gray-600">{appt.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
