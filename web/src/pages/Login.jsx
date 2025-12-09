import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '', displayName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
    const res = await googleLogin(credentialResponse.credential);
    if (res.success) {
      navigate('/home');
    } else {
      setError(res.msg);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    let res;
    if (isLogin) {
      res = await login(formData.email, formData.password);
    } else {
      res = await register(formData.email, formData.password, formData.displayName);
    }
    setLoading(false);

    if (res.success) {
      navigate('/home');
    } else {
      setError(res.msg);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-[#0E0E10]">
      {/* Animated Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[120px] animate-pulse"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-900/20 rounded-full blur-[120px] animation-delay-2000 animate-pulse"></div>
      </div>

      <div className="z-10 w-full max-w-md p-6">
        <div className="glass-card p-8 md:p-10 relative overflow-hidden group">
           {/* Decorative Border Gradient */}
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-cyan-500 to-purple-500 opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
           
           <div className="text-center mb-8">
             <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-2">
               Campus Market
             </h1>
             <p className="text-gray-400 text-sm">
               {isLogin ? 'Welcome back! Login to continue.' : 'Join the exclusive student marketplace.'}
             </p>
           </div>

           {error && (
             <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
               {error}
             </div>
           )}

           <form onSubmit={handleSubmit} className="space-y-5">
             {!isLogin && (
               <div className="space-y-1">
                 <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Full Name</label>
                 <div className="relative group/input">
                    <input
                      type="text"
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                      placeholder="John Doe"
                      value={formData.displayName}
                      onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                    />
                 </div>
               </div>
             )}

             <div className="space-y-1">
               <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">College Email</label>
               <input
                 type="email"
                 required
                 className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                 placeholder="student@college.edu"
                 value={formData.email}
                 onChange={(e) => setFormData({...formData, email: e.target.value})}
               />
             </div>

             <div className="space-y-1">
               <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Password</label>
               <input
                 type="password"
                 required
                 className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                 placeholder="••••••••"
                 value={formData.password}
                 onChange={(e) => setFormData({...formData, password: e.target.value})}
               />
             </div>

             <button
               type="submit"
               disabled={loading}
               className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-xl text-white font-bold shadow-[0_0_20px_rgba(0,209,255,0.3)] hover:shadow-[0_0_30px_rgba(0,209,255,0.5)] hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
             </button>
           </form>

           <div className="relative my-6 flex items-center justify-center">
              <div className="h-px w-full bg-white/10 absolute"></div>
              <span className="bg-[#131316] px-3 text-xs text-gray-500 relative z-10 font-medium">OR CONTINUE WITH</span>
           </div>

           <div className="flex justify-center">
              <div className="glass hover:bg-white/5 transition-all p-1 rounded-lg">
                 <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError('Google Login Failed')}
                    useOneTap
                    theme="filled_black"
                    shape="pill"
                 />
              </div>
           </div>

           <p className="text-center mt-8 text-sm text-gray-400">
             {isLogin ? "Don't have an account? " : "Already have an account? "}
             <button 
               onClick={() => setIsLogin(!isLogin)}
               className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors"
             >
               {isLogin ? 'Sign Up' : 'Log In'}
             </button>
           </p>
        </div>
        
        <p className="text-center text-xs text-gray-600 mt-6 font-medium">
          🔒 Secure Campus Verification System
        </p>
      </div>
    </div>
  );
}
