import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Campuses() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  // Mock data for campuses
  const campuses = [
    { id: 'DTU', name: 'Delhi Technological University', location: 'Delhi', status: 'Active', students: '12k+' },
    { id: 'NSUT', name: 'Netaji Subhas University of Technology', location: 'Delhi', status: 'Active', students: '8k+' },
    { id: 'IIITD', name: 'IIIT Delhi', location: 'Delhi', status: 'Active', students: '5k+' },
    { id: 'IGDTUW', name: 'Indira Gandhi Delhi Technical University', location: 'Delhi', status: 'Active', students: '4k+' },
    { id: 'IITD', name: 'IIT Delhi', location: 'Delhi', status: 'Coming Soon', students: '-' },
    { id: 'JNU', name: 'Jawaharlal Nehru University', location: 'Delhi', status: 'Coming Soon', students: '-' },
  ];

  const filtered = campuses.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0E0E10] text-white flex flex-col relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
         <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900/10 rounded-full blur-[100px]"></div>
         <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-cyan-900/10 rounded-full blur-[100px]"></div>
      </div>

      {/* Header */}
      <nav className="p-6 relative z-10 border-b border-white/5 bg-[#0E0E10]/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
           <div onClick={() => navigate('/')} className="text-2xl font-bold cursor-pointer flex items-center gap-2">
              <span>🎓</span> <span className="hidden md:inline">Campus Market</span>
           </div>
           <button onClick={() => navigate('/login')} className="px-4 py-2 border border-white/20 rounded-full hover:bg-white/10 transition text-sm font-medium">
             Login / Sign Up
           </button>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 relative z-10">
        <div className="text-center py-16 space-y-6">
           <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500">
             Find Your Campus
           </h1>
           <p className="text-gray-400 text-lg max-w-2xl mx-auto">
             Campus Market is exclusive to verified students. Select your campus to see what's trending.
           </p>
           
           <div className="max-w-xl mx-auto relative">
              <input 
                type="text" 
                placeholder="Search by college name or ID..." 
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-lg focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition shadow-xl placeholder-gray-600"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="absolute right-6 top-1/2 -translate-y-1/2 text-2xl">🔍</span>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {filtered.map(c => (
             <div key={c.id} className="glass-card p-6 rounded-2xl hover:bg-white/5 transition border border-white/5 group relative overflow-hidden">
                <div className={`absolute top-0 right-0 px-3 py-1 text-[10px] font-bold uppercase rounded-bl-xl ${c.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                   {c.status}
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition">{c.id}</h3>
                <p className="text-gray-400 text-sm mb-4 h-10">{c.name}</p>
                
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                   <div className="text-xs text-gray-500">
                      📍 {c.location}
                   </div>
                   {c.status === 'Active' ? (
                      <button onClick={() => navigate('/login')} className="text-cyan-400 text-xs font-bold hover:underline">
                         Join {c.students} Students →
                      </button>
                   ) : (
                      <span className="text-xs text-gray-600 italic">Coming Soon</span>
                   )}
                </div>
             </div>
           ))}
        </div>

        {/* Request Campus */}
        <div className="mt-20 glass p-8 rounded-3xl text-center max-w-3xl mx-auto border border-white/10 bg-gradient-to-b from-white/5 to-transparent">
           <h3 className="text-2xl font-bold text-white mb-2">Don't see your campus?</h3>
           <p className="text-gray-400 mb-6">We are expanding rapidly! Drop your email and we'll notify you when we launch.</p>
           <div className="flex gap-2 max-w-md mx-auto">
              <input type="email" placeholder="student@college.edu" className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-2 focus:outline-none focus:border-cyan-500/50" />
              <button className="px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition">Notify Me</button>
           </div>
        </div>
      </main>

      <footer className="p-8 text-center text-gray-600 text-sm border-t border-white/5 mt-12 bg-black/20">
        © 2024 Campus Market. Built for Students.
      </footer>
    </div>
  );
}
