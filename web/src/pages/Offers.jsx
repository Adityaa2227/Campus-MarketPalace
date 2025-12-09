import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Offers() {
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOffers = async () => {
        try {
            const res = await axios.get('/offers');
            setOffers(res.data);
        } catch(err) {
            console.error("Failed to load offers", err);
        } finally {
            setLoading(false);
        }
    };
    fetchOffers();

    // Firecrackers Animation
    import('canvas-confetti').then((confetti) => {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            
            // multiple origins
            confetti.default({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti.default({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);
    });

  }, []);

  if(loading) return <div className="text-center text-white mt-10">Loading Offers...</div>;

  return (
    <div className="space-y-8">
       <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
             Exclusive Student Offers
          </h1>
          <p className="text-gray-400">Verified deals from our campus partners.</p>
       </div>

       {offers.length === 0 ? (
           <div className="text-center text-gray-500 mt-10">No active offers right now. Check back later!</div>
       ) : (
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {offers.map(offer => (
             <div key={offer._id} className="relative group h-fit">
                {/* Party Gradient Border */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 rounded-2xl opacity-75 group-hover:opacity-100 blur transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                
                <div className="relative bg-[#0E0E10] rounded-2xl p-6 h-full border border-white/10 flex flex-col">
                    
                    {/* Header: Logo & Partner Tag */}
                    <div className="flex items-center gap-3 mb-4 relative">
                        {/* Logo - Full in circle */}
                        <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0 border-2 border-white/20 shadow-lg">
                           {offer.logo ? (
                              <img src={offer.logo} alt={offer.brand} className="w-full h-full object-cover" />
                           ) : (
                              <div className="w-full h-full rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 flex items-center justify-center text-2xl font-bold text-white">
                                 {offer.brand?.[0]}
                              </div>
                           )}
                        </div>
                        
                        <div>
                           <h3 className="text-gray-200 font-bold text-lg">{offer.brand}</h3>
                        </div>

                        {/* Partner Tag - Right side, orange party style */}
                        <div className="absolute right-0 top-0 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg transform rotate-1 uppercase tracking-wider border border-white/20">
                           Partner
                        </div>
                    </div>

                    {/* Image - Square */}
                    {offer.image && (
                        <div className="aspect-square w-full rounded-xl overflow-hidden mb-4 relative flex-shrink-0">
                            <img src={offer.image} className="w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-in-out" />
                        </div>
                    )}

                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-pink-500 group-hover:to-yellow-500 transition relative z-10 leading-tight">
                        {offer.title}
                    </h3>
                    
                    <p className="text-sm text-gray-400 mb-6 line-clamp-2 flex-grow">{offer.description}</p>

                    <div className="mt-auto space-y-4">
                        {/* Code Box */}
                        <div className="bg-black/50 border border-dashed border-white/20 rounded-xl p-3 flex justify-between items-center group/code hover:border-cyan-500/50 transition">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-500 uppercase">Coupon Code</span>
                                <code className="text-cyan-400 font-bold tracking-wider text-lg">{offer.code}</code>
                            </div>
                            <button 
                                onClick={() => { navigator.clipboard.writeText(offer.code); toast.success('Copied!'); }}
                                className="p-2 bg-white/5 hover:bg-cyan-500 hover:text-white rounded-lg text-gray-400 transition"
                                title="Copy Code"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                                </svg>
                            </button>
                        </div>

                        <div className="flex items-center justify-between text-xs font-medium">
                           <span className="text-red-400 bg-red-500/10 px-2 py-1 rounded border border-red-500/20">
                             Expires {format(new Date(offer.expiryDate), 'MMM dd, yyyy')}
                           </span>
                           <span className="text-gray-500">Verified Offer</span>
                        </div>
                    </div>
                </div>
             </div>
          ))}
       </div>
       )}
    </div>
  );
}
