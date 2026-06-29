import { useEffect, useState } from 'react';
import { patientAPI, reportAPI } from '../../services/api';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import { FiFileText, FiUpload, FiTrash2, FiEye, FiCpu, FiDownload } from 'react-icons/fi';

function ReportTypeIcon({ type }) {
  return type === 'pdf' ? '📄' : '🖼️';
}

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState(false);
  const [aiModal, setAiModal] = useState({ open: false, data: null, loading: false });
  const [form, setForm] = useState({ title: '', description: '', reportType: 'Other' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchReports = () => {
    patientAPI.getReports()
      .then((res) => setReports(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(fetchReports, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('reportType', form.reportType);
    try {
      await reportAPI.upload(fd);
      toast.success('Report uploaded!');
      setUploadModal(false);
      setForm({ title: '', description: '', reportType: 'Other' });
      setFile(null);
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (report) => {
    setAiModal({ open: true, data: null, loading: true });
    try {
      const res = await reportAPI.analyze(report._id);
      setAiModal({ open: true, data: res.data.data, loading: false });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
      setAiModal({ open: false, data: null, loading: false });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this report?')) return;
    try {
      await reportAPI.delete(id);
      toast.success('Report deleted');
      setReports((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <Spinner size="lg" className="h-64" />;

  return (
    <div>
      <PageHeader
        title="Medical Reports"
        subtitle="Upload and manage your medical documents"
        actions={
          <button onClick={() => setUploadModal(true)} className="btn-primary flex items-center gap-2">
            <FiUpload size={16} /> Upload Report
          </button>
        }
      />

      {reports.length === 0 ? (
        <div className="card text-center py-12">
          <FiFileText size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No reports uploaded yet</p>
          <button onClick={() => setUploadModal(true)} className="btn-primary mt-4">Upload First Report</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((rep) => (
            <div key={rep._id} className="card hover:shadow-card-hover transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <span className="text-2xl">{ReportTypeIcon({ type: rep.fileType })}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{rep.title}</h3>
                  <p className="text-xs text-gray-500">{rep.reportType}</p>
                </div>
              </div>
              {rep.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{rep.description}</p>
              )}
              <p className="text-xs text-gray-400 mb-4">
                {new Date(rep.createdAt).toLocaleDateString('en-IN')}
              </p>
              <div className="flex gap-2 flex-wrap">
                <a href={rep.fileUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs btn-secondary py-1.5 px-2.5">
                  <FiEye size={12} /> View
                </a>
                <a href={rep.fileUrl} download
                  className="flex items-center gap-1 text-xs btn-secondary py-1.5 px-2.5">
                  <FiDownload size={12} /> Download
                </a>
                {rep.fileType === 'pdf' && (
                  <button onClick={() => handleAnalyze(rep)}
                    className="flex items-center gap-1 text-xs bg-purple-50 text-purple-700 hover:bg-purple-100 py-1.5 px-2.5 rounded-lg transition-colors">
                    <FiCpu size={12} /> AI Analysis
                  </button>
                )}
                <button onClick={() => handleDelete(rep._id)}
                  className="flex items-center gap-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 py-1.5 px-2.5 rounded-lg transition-colors ml-auto">
                  <FiTrash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal isOpen={uploadModal} onClose={() => setUploadModal(false)} title="Upload Medical Report">
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Report Title *</label>
            <input type="text" className="input-field" placeholder="e.g., Blood Test Report"
              value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Report Type</label>
            <select className="input-field" value={form.reportType}
              onChange={(e) => setForm({ ...form, reportType: e.target.value })}>
              {['Lab Report', 'Radiology', 'Prescription', 'Discharge Summary', 'Other'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea className="input-field" rows={2} placeholder="Optional description"
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">File (PDF or Image) *</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png"
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
              onChange={(e) => setFile(e.target.files[0])} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setUploadModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={uploading} className="btn-primary">
              {uploading ? 'Uploading...' : 'Upload Report'}
            </button>
          </div>
        </form>
      </Modal>

      {/* AI Analysis Modal */}
      <Modal isOpen={aiModal.open} onClose={() => setAiModal({ open: false, data: null, loading: false })}
        title="AI Report Analysis" size="lg">
        {aiModal.loading ? (
          <div className="flex flex-col items-center py-8">
            <Spinner size="lg" />
            <p className="text-gray-500 mt-4">Analyzing report with AI...</p>
          </div>
        ) : aiModal.data ? (
          <div className="space-y-4">
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
              ⚠️ {aiModal.data.disclaimer}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Summary</h4>
              <p className="text-sm text-gray-700">{aiModal.data.summary}</p>
            </div>
            {aiModal.data.keyFindings?.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Key Findings</h4>
                <ul className="space-y-1">
                  {aiModal.data.keyFindings.map((f, i) => (
                    <li key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="text-primary-500">•</span> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {aiModal.data.abnormalValues?.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Abnormal Values</h4>
                <div className="space-y-2">
                  {aiModal.data.abnormalValues.map((v, i) => (
                    <div key={i} className="bg-red-50 rounded-lg p-3 text-sm">
                      <p className="font-semibold text-red-800">{v.parameter}: {v.value}</p>
                      <p className="text-red-600">Normal: {v.normalRange}</p>
                      <p className="text-gray-700">{v.concern}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {aiModal.data.recommendations?.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Recommendations</h4>
                <ul className="space-y-1">
                  {aiModal.data.recommendations.map((r, i) => (
                    <li key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="text-green-500">✓</span> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-700">Overall Health:</span>
              <span className={`badge text-sm px-3 py-1 ${
                aiModal.data.overallHealth === 'Good' ? 'bg-green-100 text-green-700' :
                aiModal.data.overallHealth === 'Critical' ? 'bg-red-100 text-red-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>{aiModal.data.overallHealth}</span>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
