import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/auth/admin-login', { email, password });
      
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['x-auth-token'] = res.data.token;
      
      updateUser(res.data.user);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.msg || 'Access Denied');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0E0E10] relative overflow-hidden">
       {/* Background Decoration */}
       <div className="absolute top-0 -left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
       <div className="absolute bottom-0 -right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>

       <div className="glass-card p-8 w-full max-w-md relative z-10 border-white/10">
          <div className="text-center mb-8">
             <h1 className="text-3xl font-bold text-white mb-2">Admin Portal</h1>
             <p className="text-gray-400 text-sm">Restricted Access. Authorized Personnel Only.</p>
          </div>

          {error && (
             <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm text-center font-bold">
                {error}
             </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
             <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Email ID</label>
                <input 
                  type="email" 
                  required
                  className="w-full bg-[#18181B] border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-1 focus:ring-cyan-500 transition outline-none"
                  placeholder="admin@campus.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
             </div>
             <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Password</label>
                <input 
                  type="password" 
                  required
                  className="w-full bg-[#18181B] border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-1 focus:ring-cyan-500 transition outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
             </div>

             <button type="submit" className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-lg shadow-lg hover:shadow-cyan-500/20 transition-all transform active:scale-95">
                Authenticate
             </button>
          </form>
          
          <div className="mt-6 text-center">
             <a href="/" className="text-xs text-gray-500 hover:text-white transition">← Return to Main Site</a>
          </div>
       </div>
    </div>
  );
}
