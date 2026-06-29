import { useEffect, useState } from 'react';
import { patientAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';

function PrescriptionCard({ prescription }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card border border-gray-100">
      <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div>
          <h3 className="font-semibold text-gray-900">
            Prescription by Dr. {prescription.doctor?.name}
          </h3>
          <p className="text-sm text-gray-500">
            {new Date(prescription.createdAt).toLocaleDateString('en-IN')}
            {prescription.validUntil && ` · Valid until ${new Date(prescription.validUntil).toLocaleDateString('en-IN')}`}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`badge text-xs ${prescription.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {prescription.isActive ? 'Active' : 'Expired'}
            </span>
            <span className="text-xs text-gray-500">{prescription.medicines?.length} medicine(s)</span>
          </div>
        </div>
        {expanded ? <FiChevronUp className="text-gray-400 mt-1" /> : <FiChevronDown className="text-gray-400 mt-1" />}
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="space-y-3">
            {prescription.medicines?.map((med, i) => (
              <div key={i} className="bg-blue-50 rounded-xl p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">💊 {med.name}</h4>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {med.dosage} · {med.frequency}
                    </p>
                    {med.duration && (
                      <p className="text-sm text-gray-600">Duration: {med.duration}</p>
                    )}
                    {med.instructions && (
                      <p className="text-sm text-gray-500 mt-1 italic">{med.instructions}</p>
                    )}
                  </div>
                  {med.reminderTimes?.length > 0 && (
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-gray-500 mb-1">Reminders</p>
                      {med.reminderTimes.map((t, j) => (
                        <span key={j} className="badge bg-primary-50 text-primary-700 text-xs block mb-0.5">
                          🔔 {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {prescription.notes && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Notes</p>
              <p className="text-sm text-gray-700">{prescription.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientAPI.getPrescriptions()
      .then((res) => setPrescriptions(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" className="h-64" />;

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        subtitle="All prescriptions issued by your doctors"
      />

      {prescriptions.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl block mb-3">💊</span>
          <p className="text-gray-500">No prescriptions found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((p) => <PrescriptionCard key={p._id} prescription={p} />)}
        </div>
      )}
    </div>
  );
}
