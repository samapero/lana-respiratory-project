import { useState, useEffect } from 'react';
import { measurementAPI, authAPI } from '../services/api';
import { motion } from 'framer-motion';
import { LogOut, Plus, Activity, Wind, Thermometer, Droplets, Download, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ setAuth }) {
  const [user, setUser] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    voc: '', temperature: '', humidity: '', co2: '',
    peak: '', mean: '', auc: '', std_dev: '', rise_time: ''
  });

  const fetchData = async () => {
    try {
      const userRes = await authAPI.getMe();
      setUser(userRes.data);
      const measRes = await measurementAPI.getAll();
      setMeasurements(measRes.data.reverse()); // oldest first for charts
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setAuth(false);
  };

  const handleSubmitMeasurement = async (e) => {
    e.preventDefault();
    try {
      const dataToSubmit = Object.keys(formData).reduce((acc, key) => {
        acc[key] = parseFloat(formData[key]);
        return acc;
      }, {});
      await measurementAPI.create(dataToSubmit);
      setShowModal(false);
      setFormData({voc:'', temperature:'', humidity:'', co2:'', peak:'', mean:'', auc:'', std_dev:'', rise_time:''});
      fetchData(); // refresh data
    } catch (err) {
      alert("Error submitting measurement");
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

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const latest = measurements.length > 0 ? measurements[measurements.length - 1] : null;

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <header className="flex justify-between items-center bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-500/30">
            <Activity className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AeroHealth</h1>
            <p className="text-xs text-slate-400">Welcome back, {user?.full_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setShowModal(true)} className="hidden md:flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl transition-colors text-sm font-medium">
            <Plus className="w-4 h-4" /> New Reading
          </button>
          <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-white transition-colors bg-white/5 rounded-xl border border-white/10">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Latest Status */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
            <h2 className="text-lg font-semibold text-white mb-6">Current Status</h2>
            
            {latest ? (
              <div className="space-y-6">
                <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center space-y-2 ${getStatusColor(latest.classification)}`}>
                  {latest.classification === 'Normal' ? <CheckCircle2 className="w-10 h-10" /> : <ShieldAlert className="w-10 h-10" />}
                  <div className="text-2xl font-bold">{latest.classification}</div>
                  <div className="text-sm opacity-80">Risk Score: {latest.risk_score}%</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Wind className="w-4 h-4" /> <span className="text-xs">VOC</span>
                    </div>
                    <div className="text-lg font-semibold text-white">{latest.voc.toFixed(1)}</div>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Thermometer className="w-4 h-4" /> <span className="text-xs">Temp</span>
                    </div>
                    <div className="text-lg font-semibold text-white">{latest.temperature.toFixed(1)}°</div>
                  </div>
                </div>
                
                <button className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-colors">
                  <Download className="w-4 h-4" /> Export Report (PDF)
                </button>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400">
                <p>No measurements yet.</p>
                <button onClick={() => setShowModal(true)} className="mt-4 text-blue-400 hover:text-blue-300">Add your first reading</button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column: Charts */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 h-[400px]">
            <h2 className="text-lg font-semibold text-white mb-6">Longitudinal Risk Trend</h2>
            {measurements.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={measurements} margin={{ top: 5, right: 20, bottom: 25, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="timestamp" stroke="#ffffff50" tickFormatter={(tick) => new Date(tick).toLocaleDateString()} />
                  <YAxis stroke="#ffffff50" domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff20', borderRadius: '12px' }}
                    labelFormatter={(label) => new Date(label).toLocaleString()}
                  />
                  <Line type="monotone" dataKey="risk_score" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500">Not enough data to display trends.</div>
            )}
          </motion.div>
        </div>
      </div>

      {/* FAB for Mobile */}
      <button onClick={() => setShowModal(true)} className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-blue-600 rounded-full shadow-lg shadow-blue-600/30 flex items-center justify-center text-white z-40">
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-900 border border-white/10 p-6 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">New Measurement</h3>
            <form onSubmit={handleSubmitMeasurement} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {Object.keys(formData).map((key) => (
                  <div key={key}>
                    <label className="block text-xs text-slate-400 mb-1 capitalize">{key.replace('_', ' ')}</label>
                    <input required type="number" step="any"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData[key]}
                      onChange={(e) => setFormData({...formData, [key]: e.target.value})}
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-medium transition-colors">Analyze</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
