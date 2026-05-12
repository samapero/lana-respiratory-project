import { useState } from 'react';
import { measurementAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldAlert, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function Guest() {
  const [formData, setFormData] = useState({
    voc: '', temperature: '', humidity: '', co2: '',
    peak: '', mean: '', auc: '', std_dev: '', rise_time: ''
  });
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const dataToSubmit = Object.keys(formData).reduce((acc, key) => {
        acc[key] = parseFloat(formData[key]);
        return acc;
      }, {});
      const res = await measurementAPI.predictGuest(dataToSubmit);
      setResult(res.data);
    } catch (err) {
      alert("Error generating prediction");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (classification) => {
    switch(classification) {
      case 'Normal': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'Moderate Risk': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'High Risk': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <Link to="/login" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Login
      </Link>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"></div>
        <h2 className="text-2xl font-bold text-white mb-2">Guest Prediction Tool</h2>
        <p className="text-slate-400 text-sm mb-8">Enter your sensor readings below to instantly get an AI-powered risk assessment without creating an account.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.keys(formData).map((key) => (
              <div key={key}>
                <label className="block text-xs text-slate-400 mb-1 capitalize">{key.replace('_', ' ')}</label>
                <input required type="number" step="any"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                  value={formData[key]}
                  onChange={(e) => setFormData({...formData, [key]: e.target.value})}
                />
              </div>
            ))}
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium transition-colors flex justify-center">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Analyze Data'}
          </button>
        </form>

        {result && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`mt-8 p-6 rounded-2xl border flex flex-col items-center justify-center text-center space-y-3 ${getStatusColor(result.classification)}`}>
            {result.classification === 'Normal' ? <CheckCircle2 className="w-12 h-12" /> : <ShieldAlert className="w-12 h-12" />}
            <div className="text-3xl font-bold">{result.classification}</div>
            <div className="text-lg opacity-80">Risk Score: {result.risk_score}%</div>
            <p className="text-sm mt-4 text-slate-400 px-4">
              * Note: This is a one-time prediction and is not saved. To track your history and progress over time, please create an account.
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
