import React from 'react';

export default function ProductPreview() {
  return (
    <section className="py-24 relative z-10 w-full max-w-7xl mx-auto px-6 overflow-hidden">
       <div className="glass-card rounded-[3rem] p-4 md:p-12 relative border border-white/10 shadow-2xl bg-[#131315]/80">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-cyan-500/5 to-transparent rounded-[3rem] pointer-events-none"></div>
          
          <div className="flex flex-col md:flex-row items-center gap-12">
             <div className="flex-1 space-y-6 text-center md:text-left z-10">
                <h2 className="text-3xl md:text-5xl font-black text-white leading-tight">
                   A Premium Marketplace <br/>
                   <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">In Your Pocket</span>
                </h2>
                <ul className="space-y-4 text-gray-400 text-lg">
                   <li className="flex items-center gap-3 justify-center md:justify-start">
                      <span className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs font-bold">✓</span>
                      Instant Chat & Negotiations
                   </li>
                   <li className="flex items-center gap-3 justify-center md:justify-start">
                      <span className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs font-bold">✓</span>
                      Real-time Notifications
                   </li>
                   <li className="flex items-center gap-3 justify-center md:justify-start">
                      <span className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs font-bold">✓</span>
                      Smart Search & Filters
                   </li>
                </ul>
             </div>

             {/* Visual representation using CSS only mockups for performance/reliability */}
             <div className="flex-1 relative h-[400px] w-full flex items-center justify-center perspective-[1000px]">
                {/* Back Card (Chat) */}
                <div className="absolute right-0 md:right-10 w-64 h-80 glass bg-[#1e1e24] rounded-2xl border border-white/10 transform rotate-6 translate-x-10 translate-y-4 opacity-70 scale-90 shadow-xl z-0">
                   <div className="p-4 border-b border-white/5 flex gap-2 items-center">
                      <div className="w-8 h-8 rounded-full bg-gray-600"></div>
                      <div className="h-2 w-20 bg-gray-600 rounded"></div>
                   </div>
                   <div className="p-4 space-y-3">
                      <div className="bg-cyan-900/40 p-2 rounded-lg rounded-tr-none w-3/4 ml-auto text-xs text-cyan-100">Is this still available?</div>
                      <div className="bg-white/10 p-2 rounded-lg rounded-tl-none w-3/4 text-xs text-gray-300">Yes! Can we meet at the library?</div>
                   </div>
                </div>

                {/* Front Card (Listing) */}
                <div className="absolute z-10 w-72 h-96 glass bg-[#0E0E10] rounded-2xl border border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.5)] transform -rotate-3 hover:rotate-0 transition-transform duration-500 overflow-hidden flex flex-col">
                   <div className="h-48 bg-gradient-to-br from-gray-800 to-gray-900 relative">
                      <div className="absolute top-2 right-2 glass px-2 py-1 rounded text-xs text-white">Electronics</div>
                   </div>
                   <div className="p-5 flex-1 flex flex-col">
                      <div className="h-4 w-3/4 bg-white/20 rounded mb-2"></div>
                      <div className="h-8 mb-4 text-2xl font-bold text-white">₹ 14,500</div>
                      <button className="mt-auto w-full py-2 bg-white text-black font-bold rounded-lg text-sm">View Details</button>
                   </div>
                </div>
             </div>
          </div>
       </div>
    </section>
  );
}
