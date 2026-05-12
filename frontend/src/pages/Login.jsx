import { useState } from 'react';
import { authAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Wind, Lock, Mail, User, Activity } from 'lucide-react';

export default function Login({ setAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '', password: '', full_name: '', age: '', gender: 'Male', smoking_status: 'Non-Smoker'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        const { data } = await authAPI.login(formData.email, formData.password);
        localStorage.setItem('token', data.access_token);
        setAuth(true);
      } else {
        await authAPI.register({
          email: formData.email,
          password: formData.password,
          full_name: formData.full_name,
          age: parseInt(formData.age),
          gender: formData.gender,
          smoking_status: formData.smoking_status
        });
        const { data } = await authAPI.login(formData.email, formData.password);
        localStorage.setItem('token', data.access_token);
        setAuth(true);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-4 border border-blue-500/30">
            <Wind className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">AeroHealth</h1>
          <p className="text-slate-400 text-sm mt-1 text-center">Respiratory Health Risk Assessment System</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <input required type="text" placeholder="Full Name" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  onChange={e => setFormData({...formData, full_name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" placeholder="Age" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  onChange={e => setFormData({...formData, age: e.target.value})} />
                <select className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all [&>option]:bg-slate-900"
                  onChange={e => setFormData({...formData, gender: e.target.value})}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="relative">
                <Activity className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <select className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all [&>option]:bg-slate-900"
                  onChange={e => setFormData({...formData, smoking_status: e.target.value})}>
                  <option>Non-Smoker</option>
                  <option>Former Smoker</option>
                  <option>Current Smoker</option>
                </select>
              </div>
            </motion.div>
          )}

          <div className="relative">
            <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input required type="email" placeholder="Email address" 
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input required type="password" placeholder="Password" 
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-medium py-3 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-blue-500/25 flex justify-center"
          >
            {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center space-y-4">
          <button onClick={() => setIsLogin(!isLogin)} className="text-slate-400 hover:text-white transition-colors text-sm block w-full">
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
          
          <div className="pt-4 border-t border-white/10">
            <Link to="/guest" className="text-blue-400 hover:text-blue-300 transition-colors text-sm font-medium">
              Try the tool without an account
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
