import { useEffect, useRef, useState } from 'react';
import { patientAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import PageHeader from '../../components/common/PageHeader';
import { FiDownload, FiShare2 } from 'react-icons/fi';
import html2canvas from 'html2canvas';

export default function HealthCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const cardRef = useRef(null);

  useEffect(() => {
    patientAPI.getHealthCard()
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const downloadCard = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { scale: 2, useCORS: true });
    const link = document.createElement('a');
    link.download = `EHealthCard-${data?.card?.cardNumber}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (loading) return <Spinner size="lg" className="h-64" />;
  if (!data) return <p className="text-center text-gray-500">No health card found</p>;

  const { card, patient } = data;

  return (
    <div>
      <PageHeader
        title="E-Health Card"
        subtitle="Your digital health identity card"
        actions={
          <button onClick={downloadCard} className="btn-primary flex items-center gap-2">
            <FiDownload size={16} /> Download Card
          </button>
        }
      />

      <div className="flex flex-col items-center">
        {/* The actual card */}
        <div
          ref={cardRef}
          className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 50%, #38bdf8 100%)' }}
        >
          {/* Indian flag stripe */}
          <div style={{ background: 'linear-gradient(to right, #FF9933 33%, #FFFFFF 33%, #FFFFFF 66%, #138808 66%)', height: '5px' }} />

          {/* Card header */}
          <div className="px-6 pt-5 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <span className="text-xl">🏥</span>
              </div>
              <div>
                <p className="text-white font-bold text-sm leading-tight">Digital India</p>
                <p className="text-blue-100 text-xs">E-Health Card</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-blue-100 text-xs">Govt. of India</p>
              <p className="text-white text-xs font-semibold">Ministry of Health</p>
            </div>
          </div>

          {/* Card body */}
          <div className="px-6 pb-6">
            <div className="bg-white bg-opacity-10 rounded-xl p-4 flex gap-4">
              {/* Patient info */}
              <div className="flex-1">
                <div className="w-16 h-16 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-white text-2xl font-bold mb-3 overflow-hidden">
                  {patient.avatar ? (
                    <img src={patient.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    patient.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <h2 className="text-white font-bold text-xl">{patient.name}</h2>
                <p className="text-blue-100 text-xs mt-0.5">{patient.email}</p>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-200 text-xs w-28">Card Number:</span>
                    <span className="text-white text-xs font-mono font-semibold">{card.cardNumber}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-200 text-xs w-28">Blood Group:</span>
                    <span className="text-white text-sm font-bold">{patient.bloodGroup || 'Not Set'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-200 text-xs w-28">Emergency:</span>
                    <div>
                      <p className="text-white text-xs font-semibold">{patient.emergencyContact?.name || 'Not Set'}</p>
                      <p className="text-blue-100 text-xs">{patient.emergencyContact?.phone || ''}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center justify-center">
                <div className="bg-white p-2 rounded-lg">
                  {card.qrCode ? (
                    <img src={card.qrCode} alt="QR Code" className="w-24 h-24" />
                  ) : (
                    <div className="w-24 h-24 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">
                      No QR
                    </div>
                  )}
                </div>
                <p className="text-blue-100 text-xs mt-2 text-center">Scan for<br />Emergency Info</p>
              </div>
            </div>

            {/* Allergies */}
            {patient.allergies?.length > 0 && (
              <div className="mt-3 bg-red-500 bg-opacity-30 rounded-lg px-3 py-2">
                <p className="text-red-100 text-xs font-semibold">
                  ⚠️ ALLERGIES: {patient.allergies.join(', ')}
                </p>
              </div>
            )}

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between">
              <p className="text-blue-100 text-xs">
                Issued: {new Date(card.createdAt).toLocaleDateString('en-IN')}
              </p>
              <p className="text-blue-100 text-xs">🔒 Secure Digital ID</p>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 max-w-md w-full card">
          <h3 className="font-semibold text-gray-900 mb-3">How to use your E-Health Card</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-primary-600 font-bold mt-0.5">1.</span>
              <span>Share your <strong>Card Number</strong> with doctors for easy profile lookup</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-600 font-bold mt-0.5">2.</span>
              <span>The <strong>QR Code</strong> provides emergency responders with critical health info</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-600 font-bold mt-0.5">3.</span>
              <span><strong>Download</strong> and save a copy for offline access</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-600 font-bold mt-0.5">4.</span>
              <span>Keep your profile <strong>updated</strong> to ensure accurate emergency information</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
