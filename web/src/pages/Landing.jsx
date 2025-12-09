import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HowItWorks from '../components/landing/HowItWorks';
import ProductPreview from '../components/landing/ProductPreview';
import Testimonials from '../components/landing/Testimonials';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleStart = () => {
    if (user) navigate('/home');
    else navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0E0E10] text-white overflow-hidden relative selection:bg-cyan-500/30">
      
      {/* Animated Glower Background */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[120px] animate-pulse"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-900/20 rounded-full blur-[120px] animation-delay-2000 animate-pulse"></div>
      </div>

      {/* Sticky Navbar */}
      <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#0E0E10]/80 backdrop-blur-xl border-b border-white/5 py-4' : 'py-6 bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="text-2xl font-bold flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
            <span className="text-3xl md:text-4xl">🎓</span> 
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 hidden sm:inline-block">Campus Market</span>
          </div>
          <div className="flex gap-4 items-center">
            {!user ? (
               <>
                <button 
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 text-gray-300 hover:text-white font-medium transition-colors text-sm md:text-base"
                >
                  Login
                </button>
                <button 
                  onClick={() => navigate('/login')}
                  className="px-5 py-2 md:px-6 md:py-2.5 bg-transparent border border-cyan-500/50 text-cyan-400 font-bold rounded-xl hover:bg-cyan-500/10 hover:shadow-[0_0_20px_rgba(0,209,255,0.2)] transition-all text-sm md:text-base"
                >
                  Get Started
                </button>
               </>
            ) : (
                <button 
                  onClick={() => navigate('/home')}
                  className="px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                >
                  Go to Dashboard
                </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col pt-32 lg:pt-40 pb-20 relative z-10 w-full">
        
        <div className="max-w-7xl mx-auto px-6 w-full flex flex-col lg:flex-row items-center gap-16">
           <div className="flex-1 space-y-8 text-center lg:text-left">
             <div className="inline-block px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-bold tracking-widest uppercase mb-4 animate-fade-in-up">
               🚀 Available for {user?.campusId || 'DTU & NSUT'}
             </div>
             
             <h1 className="text-5xl lg:text-7xl font-black text-white leading-tight tracking-tight">
               Buy. Sell. <br/>
               <span className="relative inline-block">
                 <span className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 blur-2xl opacity-30"></span>
                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 relative">Connect.</span>
               </span>
             </h1>
             
             <p className="text-xl text-gray-400 max-w-2xl mx-auto lg:mx-0 font-light leading-relaxed">
               The exclusive, verified marketplace for students. <br/>
               <span className="text-white font-medium">Safe. Fast. Community-Driven.</span>
             </p>

             <div className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start pt-4">
                <button 
                  onClick={handleStart}
                  className="px-8 py-4 bg-white text-black text-lg font-bold rounded-2xl hover:bg-gray-100 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>Start Trading</span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </button>
                <button 
                   onClick={() => navigate('/campuses')}
                   className="px-8 py-4 glass border border-white/10 text-white text-lg font-bold rounded-2xl hover:bg-white/10 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                >
                  Explore Campuses
                </button>
             </div>
             
             <div className="pt-10 flex items-center justify-center lg:justify-start gap-12 text-gray-500 border-t border-white/5 mt-8 max-w-lg mx-auto lg:mx-0">
                <div className="text-center">
                  <div className="text-3xl font-black text-white mb-1">5k+</div>
                  <div className="text-[10px] uppercase tracking-widest font-bold">Students</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-black text-white mb-1">10k+</div>
                  <div className="text-[10px] uppercase tracking-widest font-bold">Listings</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-black text-white mb-1">Active</div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-green-400">Community</div>
                </div>
             </div>
           </div>

           {/* Hero Visual */}
           <div className="flex-1 relative hidden lg:block perspective-[2000px]">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 rounded-full blur-[100px] -z-10 animate-pulse"></div>
             
             <div className="relative transform rotate-y-[-10deg] rotate-x-[5deg] hover:rotate-0 transition-all duration-700 ease-out preserve-3d">
                <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-2xl relative bg-[#0E0E10]/60 backdrop-blur-xl">
                   {/* Mock UI Content */}
                   <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 p-[2px]">
                         <div className="w-full h-full rounded-full bg-black"></div>
                      </div>
                      <div>
                         <div className="h-2 w-32 bg-white/20 rounded mb-2"></div>
                         <div className="h-2 w-20 bg-white/10 rounded"></div>
                      </div>
                   </div>
                   <div className="h-64 rounded-2xl bg-gradient-to-br from-gray-800 to-black border border-white/5 mb-6 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white/20 font-bold text-4xl">ITEM</div>
                   </div>
                   <div className="flex justify-between items-center">
                      <div>
                         <div className="h-3 w-40 bg-white/30 rounded mb-2"></div>
                         <div className="h-8 w-24 bg-cyan-500/20 rounded-lg border border-cyan-500/50 flex items-center justify-center text-cyan-400 font-bold">₹ 5,000</div>
                      </div>
                      <button className="px-6 py-3 bg-white text-black font-bold rounded-xl shadow-lg hover:scale-105 transition">Chat</button>
                   </div>
                </div>

                {/* Floating Notification */}
                <div className="absolute -left-12 top-24 glass p-4 rounded-xl border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.5)] flex items-center gap-3 animate-bounce-slow backdrop-blur-xl">
                   <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-black font-bold shadow-lg shadow-green-500/20">✓</div>
                   <div>
                      <p className="text-white font-bold text-sm">Item Sold!</p>
                      <p className="text-gray-400 text-xs">Just now</p>
                   </div>
                </div>
             </div>
           </div>
        </div>

        {/* Sections */}
        <HowItWorks />
        <ProductPreview />
        <Testimonials />

        {/* CTA Footer */}
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
           <div className="glass-card p-12 rounded-[3rem] border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 blur-[80px]"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/20 blur-[80px]"></div>
              
              <h2 className="text-4xl font-black text-white mb-6 relative z-10">Ready to join your campus?</h2>
              <p className="text-gray-400 mb-8 max-w-lg mx-auto relative z-10">
                Join the fastest growing student marketplace. Safe, secure, and exclusive.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
                 <button onClick={handleStart} className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-purple-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-cyan-500/20 hover:scale-105 transition">
                    Create Account
                 </button>
                 <button onClick={() => navigate('/campuses')} className="px-8 py-4 glass border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition">
                    Find My Campus
                 </button>
              </div>
           </div>
           
           <footer className="mt-16 text-gray-600 text-sm">
             <div className="flex justify-center gap-8 mb-4">
                <a href="#" className="hover:text-white transition">About</a>
                <a href="#" className="hover:text-white transition">Safety</a>
                <a href="#" className="hover:text-white transition">Support</a>
                <a href="#" className="hover:text-white transition">Terms</a>
             </div>
             <p>© 2024 Campus Market. Built for Students.</p>
           </footer>
        </div>

      </main>
    </div>
  );
}
