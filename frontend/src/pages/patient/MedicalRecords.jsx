import { useEffect, useState } from 'react';
import { patientAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import { FiActivity, FiChevronDown, FiChevronUp } from 'react-icons/fi';

function RecordCard({ record }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card border border-gray-100 hover:border-primary-200 transition-all">
      <div
        className="flex items-start justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <FiActivity className="text-primary-600" size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{record.diagnosis || 'General Visit'}</h3>
            <p className="text-sm text-gray-500">
              Dr. {record.doctor?.name} · {new Date(record.visitDate).toLocaleDateString('en-IN')}
            </p>
          </div>
        </div>
        {expanded ? <FiChevronUp className="text-gray-400 mt-1" /> : <FiChevronDown className="text-gray-400 mt-1" />}
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {record.symptoms?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Symptoms</p>
              <div className="flex flex-wrap gap-1">
                {record.symptoms.map((s, i) => (
                  <span key={i} className="badge bg-blue-50 text-blue-700 text-xs px-2 py-0.5">{s}</span>
                ))}
              </div>
            </div>
          )}
          {record.diseases?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Diseases</p>
              <div className="flex flex-wrap gap-1">
                {record.diseases.map((d, i) => (
                  <span key={i} className="badge bg-red-50 text-red-700 text-xs px-2 py-0.5">{d}</span>
                ))}
              </div>
            </div>
          )}
          {record.treatment && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Treatment</p>
              <p className="text-sm text-gray-700">{record.treatment}</p>
            </div>
          )}
          {record.doctorNotes && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Doctor Notes</p>
              <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{record.doctorNotes}</p>
            </div>
          )}
          {record.vitalSigns && Object.values(record.vitalSigns).some(Boolean) && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Vital Signs</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.entries(record.vitalSigns).map(([key, val]) =>
                  val ? (
                    <div key={key} className="bg-green-50 rounded-lg p-2">
                      <p className="text-xs text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-sm font-semibold text-gray-900">{val}</p>
                    </div>
                  ) : null
                )}
              </div>
            </div>
          )}
          {record.followUpDate && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Follow-up Date</p>
              <p className="text-sm text-primary-600 font-medium">
                {new Date(record.followUpDate).toLocaleDateString('en-IN')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientAPI.getMedicalRecords()
      .then((res) => setRecords(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" className="h-64" />;

  return (
    <div>
      <PageHeader
        title="Medical Records"
        subtitle={`${records.length} record${records.length !== 1 ? 's' : ''} found`}
      />

      {records.length === 0 ? (
        <div className="card text-center py-12">
          <FiActivity size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No medical records yet</p>
          <p className="text-sm text-gray-400 mt-1">Visit a doctor to add records</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => <RecordCard key={rec._id} record={rec} />)}
        </div>
      )}
    </div>
  );
}
