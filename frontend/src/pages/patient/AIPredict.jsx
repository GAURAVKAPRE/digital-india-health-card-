import { useState } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Spinner from '../../components/common/Spinner';
import { FiPlus, FiX, FiCpu, FiAlertTriangle } from 'react-icons/fi';

const commonSymptoms = [
  'Fever', 'Headache', 'Cough', 'Fatigue', 'Nausea', 'Vomiting',
  'Chest Pain', 'Shortness of breath', 'Dizziness', 'Abdominal pain',
  'Back pain', 'Joint pain', 'Sore throat', 'Runny nose', 'Diarrhea',
];

const urgencyColors = {
  Emergency: 'bg-red-100 text-red-800 border-red-300',
  High: 'bg-orange-100 text-orange-800 border-orange-300',
  Moderate: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  Low: 'bg-green-100 text-green-800 border-green-300',
};

const probabilityColors = {
  High: 'bg-red-50 border-red-200',
  Medium: 'bg-yellow-50 border-yellow-200',
  Low: 'bg-green-50 border-green-200',
};

export default function AIPredict() {
  const [symptoms, setSymptoms] = useState([]);
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const addSymptom = (s = input.trim()) => {
    if (!s || symptoms.includes(s)) return;
    setSymptoms([...symptoms, s]);
    setInput('');
  };

  const removeSymptom = (s) => setSymptoms(symptoms.filter((x) => x !== s));

  const handlePredict = async () => {
    if (symptoms.length === 0) { toast.error('Add at least one symptom'); return; }
    setLoading(true);
    setResult(null);
    try {
      const res = await aiAPI.predict(symptoms);
      setResult(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI prediction failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="AI Symptom Checker"
        subtitle="Powered by Google Gemini AI"
      />

      {/* Disclaimer */}
      <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex gap-3">
        <FiAlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={20} />
        <div>
          <p className="font-semibold text-amber-800 text-sm">Medical Disclaimer</p>
          <p className="text-sm text-amber-700 mt-0.5">
            This AI tool is for <strong>informational purposes only</strong> and does NOT replace professional medical advice.
            Always consult a qualified healthcare provider for diagnosis and treatment.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input section */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiCpu className="text-primary-600" /> Enter Your Symptoms
          </h2>

          {/* Common symptoms */}
          <p className="text-xs text-gray-500 mb-2">Quick select common symptoms:</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {commonSymptoms.map((s) => (
              <button
                key={s}
                onClick={() => addSymptom(s)}
                disabled={symptoms.includes(s)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  symptoms.includes(s)
                    ? 'bg-primary-100 text-primary-700 border-primary-300 cursor-default'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary-400 hover:text-primary-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Custom input */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              className="input-field flex-1"
              placeholder="Type a custom symptom..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addSymptom()}
            />
            <button onClick={() => addSymptom()} className="btn-primary px-3">
              <FiPlus size={18} />
            </button>
          </div>

          {/* Selected symptoms */}
          <div>
            <p className="text-xs text-gray-500 mb-2">Selected symptoms ({symptoms.length}):</p>
            <div className="min-h-[60px] p-3 bg-gray-50 rounded-xl flex flex-wrap gap-2">
              {symptoms.length === 0 ? (
                <p className="text-gray-400 text-sm">No symptoms selected</p>
              ) : (
                symptoms.map((s) => (
                  <span key={s} className="badge bg-primary-100 text-primary-700 px-3 py-1 flex items-center gap-1">
                    {s}
                    <button onClick={() => removeSymptom(s)} className="ml-1 hover:text-red-600">
                      <FiX size={12} />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          <button
            onClick={handlePredict}
            disabled={loading || symptoms.length === 0}
            className="btn-primary w-full mt-4 py-3 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Spinner size="sm" /> Analyzing with AI...</>
            ) : (
              <><FiCpu size={16} /> Analyze Symptoms</>
            )}
          </button>
        </div>

        {/* Results section */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">AI Analysis Results</h2>
          {!result && !loading && (
            <div className="text-center py-8">
              <FiCpu size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Add symptoms and click "Analyze" to see AI predictions</p>
            </div>
          )}
          {loading && (
            <div className="flex flex-col items-center py-8">
              <Spinner size="lg" />
              <p className="text-gray-500 mt-4 text-sm">Google Gemini AI is analyzing your symptoms...</p>
            </div>
          )}
          {result && (
            <div className="space-y-5">
              {/* Urgency level */}
              <div className={`p-3 rounded-xl border font-semibold text-sm ${urgencyColors[result.urgencyLevel] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                🚨 Urgency Level: {result.urgencyLevel}
              </div>

              {/* Possible diseases */}
              {result.possibleDiseases?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Possible Conditions</h3>
                  <div className="space-y-2">
                    {result.possibleDiseases.map((d, i) => (
                      <div key={i} className={`p-3 rounded-xl border ${probabilityColors[d.probability] || 'bg-gray-50 border-gray-200'}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-gray-900 text-sm">{d.name}</span>
                          <span className={`badge text-xs ${
                            d.probability === 'High' ? 'bg-red-100 text-red-700' :
                            d.probability === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>{d.probability} probability</span>
                        </div>
                        <p className="text-xs text-gray-600">{d.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Risk factors */}
              {result.riskFactors?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Risk Factors</h3>
                  <ul className="space-y-1">
                    {result.riskFactors.map((r, i) => (
                      <li key={i} className="text-sm text-gray-700 flex gap-2">
                        <span className="text-orange-500">⚠</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {result.recommendations?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Recommendations</h3>
                  <ul className="space-y-1">
                    {result.recommendations.map((r, i) => (
                      <li key={i} className="text-sm text-gray-700 flex gap-2">
                        <span className="text-green-500">✓</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                ⚠️ {result.disclaimer}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
