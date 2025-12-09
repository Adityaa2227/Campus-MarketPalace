import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import SkeletonCard from '../components/SkeletonCard';
import toast from 'react-hot-toast';

function OffersCarousel() {
  const [offers, setOffers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await axios.get('/offers');
        setOffers(res.data);
      } catch (err) {
        console.error("Failed to load offers", err);
      }
    };
    fetchOffers();
  }, []);

  if (offers.length === 0) return null;

  return (
    <div className="w-full relative group">
       <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-2xl opacity-20 blur-lg transition duration-500 group-hover:opacity-40"></div>
       <div className="relative glass-card p-6 overflow-hidden rounded-2xl">
          <div className="flex justify-between items-center mb-4">
             <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                🔥 Exclusive Deals
             </h2>
             <button onClick={() => navigate('/offers')} className="text-sm text-cyan-400 hover:text-white transition">View All</button>
          </div>
          
          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 snap-x">
             {offers.map(offer => (
                <div key={offer._id} className="min-w-[280px] md:min-w-[320px] bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col snap-center relative overflow-hidden group/card hover:bg-white/5 transition">
                   
                   {/* Background Gradient */}
                   <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2"></div>

                   {/* Logo & Status */}
                   <div className="flex justify-between items-start mb-3 relative z-10">
                      <div className="flex items-center gap-2">
                         {offer.logo ? (
                            <img src={offer.logo} alt={offer.brand} className="w-8 h-8 rounded-full object-cover bg-white" />
                         ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">
                               {offer.brand[0]}
                            </div>
                         )}
                         <span className="font-bold text-gray-200">{offer.brand}</span>
                      </div>
                      <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-1 rounded border border-red-500/20">
                         {formatDistanceToNow(new Date(offer.expiryDate))} left
                      </span>
                   </div>

                   {/* Offer Image (Optional) */}
                   {offer.image && (
                       <img src={offer.image} alt={offer.title} className="w-full h-32 object-cover rounded-lg mb-3 border border-white/5 opacity-80 group-hover/card:opacity-100 transition" />
                   )}
                   
                   <h3 className="text-lg font-bold text-white mb-1 leading-tight">{offer.title}</h3>
                   <p className="text-xs text-gray-400 mb-4 line-clamp-2">{offer.description}</p>

                   {/* Code Box */}
                   <div className="mt-auto bg-black/50 border border-dashed border-white/20 rounded-lg p-2 flex justify-between items-center">
                      <code className="text-cyan-400 font-bold tracking-wider">{offer.code}</code>
                      <button 
                        onClick={() => { navigator.clipboard.writeText(offer.code); toast.success('Copied!'); }}
                        className="p-1 hover:text-white text-gray-500 transition" title="Copy Code"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                           <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                         </svg>
                      </button>
                   </div>
                </div>
             ))}
          </div>
       </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State
  const [activeTab, setActiveTab] = useState('sell'); // 'sell', 'rent'
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showFabMenu, setShowFabMenu] = useState(false);
  
  const socket = useRef(null);

  // Socket & Initial Fetch
  useEffect(() => {
    socket.current = io('http://localhost:5000');
    socket.current.emit('join_room', user.id); 
    return () => socket.current.disconnect();
  }, [user.id]);

  // Data Fetching
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const isRent = activeTab === 'rent';
        const query = new URLSearchParams({
           isRent,
           search,
           category: category !== 'All' ? category : ''
        }).toString();
        
        const res = await axios.get(`/listings?${query}`);
        setListings(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    // Debounce
    const timer = setTimeout(() => { fetchData(); }, 500);
    return () => clearTimeout(timer);
  }, [activeTab, search, category]);

  const startChat = async (peerId, entityId) => {
    try {
      await axios.post('/chats', { peerId, listingId: entityId });
      window.location.href = `/chat`; 
    } catch(err) {
      toast.error('Error starting chat');
    }
  };

  // Smart Category Mapping for College Students
  const categoryKeywords = {
    Electronics: ['phone', 'mobile', 'android', 'iphone', 'tablet', 'ipad', 'kindle', 'laptop', 'macbook', 'pc', 'computer', 'monitor', 'keyboard', 'mouse', 'earphone', 'headphone', 'airpod', 'bud', 'speaker', 'bluetooth', 'watch', 'tracker', 'calculator', 'router', 'wifi', 'charger', 'cable', 'powerbank', 'pendrive', 'usb', 'camera', 'lens', 'printer'],
    Fashion: ['shirt', 'tshirt', 'tee', 'top', 'jeans', 'pant', 'trouser', 'short', 'skirt', 'dress', 'kurta', 'kurti', 'saree', 'hoodie', 'sweatshirt', 'jacket', 'coat', 'blazer', 'sweater', 'shoe', 'sneaker', 'boot', 'sandal', 'slipper', 'heel', 'flat', 'slider', 'croc', 'bag', 'backpack', 'handbag', 'wallet', 'purse', 'belt', 'cap', 'hat', 'tie', 'scarf', 'goggle', 'sunglass', 'jewellery', 'ring', 'necklace', 'uniform', 'labcoat', 'apron'],
    Books: ['book', 'novel', 'fiction', 'nonfiction', 'comic', 'manga', 'textbook', 'guide', 'refresher', 'dictionary', 'atlas', 'encyclopedia', 'notes', 'assignment', 'paper', 'question', 'syllabus', 'stationery', 'pen', 'pencil', 'eraser', 'sharpener', 'scale', 'ruler', 'geometry', 'compass', 'drafter', 'chart', 'file', 'folder', 'notebook', 'register', 'diary', 'journal'],
    'Room Essentials': ['bed', 'mattress', 'pillow', 'cushion', 'blanket', 'quilt', 'sheet', 'curtain', 'blind', 'carpet', 'rug', 'mat', 'chair', 'table', 'desk', 'stool', 'sofa', 'beanbag', 'cupboard', 'cabinet', 'shelf', 'rack', 'stand', 'mirror', 'lamp', 'light', 'bulb', 'extension', 'socket', 'bucket', 'mug', 'tub', 'basket', 'dustbin', 'broom', 'mop', 'kettle', 'induction', 'heater', 'cooler', 'fan', 'iron', 'lock', 'key', 'umbrella'],
    Sports: ['bat', 'ball', 'wicket', 'stump', 'glove', 'pad', 'helmet', 'racket', 'shuttle', 'cock', 'football', 'soccer', 'basketball', 'volleyball', 'net', 'skate', 'board', 'dumbell', 'weight', 'plate', 'rod', 'gym', 'yoga', 'mat', 'jersey', 'spike'],
    Cycles: ['cycle', 'bicycle', 'bike', 'scooter', 'scooty', 'pump', 'lock', 'helmet', 'light', 'bell'],
    Music: ['guitar', 'ukulele', 'keyboard', 'piano', 'drum', 'flute', 'violin', 'mic', 'microphone', 'stand', 'amplifier', 'amp']
  };

  const getNormalizedCategory = (inputCat) => {
      if(!inputCat) return 'Others';
      const cleanInput = inputCat.trim().toLowerCase();
      
      // Check exact parent match first (case insensitive)
      const parentMatch = Object.keys(categoryKeywords).find(k => k.toLowerCase() === cleanInput);
      if(parentMatch) return parentMatch;

      // Check keywords
      for (const [parent, keywords] of Object.entries(categoryKeywords)) {
          if (keywords.some(k => cleanInput.includes(k))) {
              return parent;
          }
      }

      // Return 'Others' if unmapped
      return 'Others';
  };
  
  const getCategoryStats = () => {
    const stats = { All: 0, Others: 0 };
    // Initialize stats with known categories to ensure they appear even if count is 0
    Object.keys(categoryKeywords).forEach(key => stats[key] = 0);

    const uniqueCats = new Set([...Object.keys(categoryKeywords), 'Others']);

    listings.forEach(item => {
        const cat = getNormalizedCategory(item.category);
        stats.All++;
        uniqueCats.add(cat);
        stats[cat] = (stats[cat] || 0) + 1;
    });

    const sortedCategories = ['All', ...Array.from(uniqueCats).filter(c => c !== 'All' && c !== 'Others').sort((a, b) => {
        const countDiff = (stats[b] || 0) - (stats[a] || 0);
        if (countDiff !== 0) return countDiff;
        return a.localeCompare(b);
    }), 'Others'];

    return { 
        counts: stats, 
        availableCategories: sortedCategories
    };
  };

  const { counts, availableCategories } = getCategoryStats();

  const filteredItems = listings.filter(item => {
     if(category === 'All') return true;
     return getNormalizedCategory(item.category) === category;
  });

  return (
    <div className="space-y-8">
      
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center gap-6 py-8">
         <div className="w-full max-w-2xl space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400">
              Find what you need <br/> <span className="text-cyan-400 drop-shadow-[0_0_20px_rgba(0,209,255,0.4)]">on Campus.</span>
            </h1>
            
            {/* Search Bar */}
            <div className="relative group max-w-lg mx-auto w-full">
               <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl opacity-30 group-hover:opacity-75 transition duration-500 blur"></div>
               <div className="relative flex items-center bg-[#18181B] rounded-xl p-2 shadow-2xl">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-gray-400 ml-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                  <input 
                    placeholder={`Search for ${activeTab === 'rent' ? 'rentals' : 'items'}...`}
                    className="w-full bg-transparent border-none focus:ring-0 text-white placeholder-gray-500 py-2 px-3 text-lg"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
               </div>
            </div>
         </div>
      </div>
      
      {/* Offers Carousel */}
      <OffersCarousel />

      {/* Tabs & Filters */}
      <div className="space-y-6">
          <div className="flex gap-8 justify-center border-b border-white/5 pb-1 w-full max-w-4xl mx-auto">
             {['sell', 'rent'].map(tab => (
               <button
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`pb-3 px-4 text-lg font-medium transition-all relative ${
                   activeTab === tab 
                   ? 'text-cyan-400' 
                   : 'text-gray-500 hover:text-gray-300'
                 }`}
               >
                 {tab === 'sell' ? 'For Sale' : 'For Rent'}
                 {activeTab === tab && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_8px_#00D1FF]"></span>}
               </button>
             ))}
          </div>

          <div className="flex gap-3 overflow-x-auto py-4 px-4 scrollbar-hide justify-start md:justify-center max-w-6xl mx-auto flex-nowrap">
            {availableCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`flex-shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 border flex items-center gap-2 whitespace-nowrap ${
                   category === cat 
                   ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(0,209,255,0.2)] scale-105' 
                   : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {cat}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${category === cat ? 'bg-cyan-500/20' : 'bg-white/10'}`}>
                   {counts[cat]}
                </span>
              </button>
            ))}
          </div>
      </div>

      {/* Content Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
           {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <>
            {filteredItems.length === 0 ? (
              <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10 glass">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-500">
                   <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                     <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3.75h3.75M12 21V3" /> 
                   </svg>
                </div>
                <h3 className="text-lg font-medium text-white">No items found</h3>
                <p className="text-gray-500 mb-6">Be the first to post in this category!</p>
                <button 
                  onClick={() => navigate('/create')}
                  className="px-6 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 font-semibold shadow-[0_0_15px_rgba(0,209,255,0.4)] transition"
                >
                  Post Item
                </button>
              </div>
            ) : (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredItems.map(item => (
                       <div 
                         key={item._id} 
                         onClick={() => navigate(`/listing/${item._id}`)}
                         className="glass-card overflow-hidden group flex flex-col relative cursor-pointer"
                       >
                         <div className="h-56 bg-[#0E0E10] relative overflow-hidden">
                           {item.images && item.images.length > 0 ? (
                              <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                           ) : (
                              <div className="flex items-center justify-center h-full text-gray-600 bg-white/5 font-medium">No Image</div>
                           )}
                           
                           {/* Badges */}
                           <div className="absolute top-3 right-3">
                              <span className="glass px-2 py-1 rounded-md text-xs font-bold text-white backdrop-blur-md">
                                {item.category}
                              </span>
                           </div>
                           <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/80 to-transparent"></div>
                           <div className="absolute bottom-3 left-3 flex gap-1 items-center text-white/80 text-[10px]">
                               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                 <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
                                 <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 8.201 2.365 9.336 6.41.15.539.15 1.107 0 1.646A10.004 10.004 0 0110 17c-4.257 0-8.201-2.365-9.336-6.41zM2 10a8 8 0 0116 0 8 8 0 01-16 0z" clipRule="evenodd" />
                               </svg>
                               <span>{item.views || 0}</span>
                           </div>
                         </div>
                         
                         <div className="p-5 flex flex-col flex-1">
                           <div className="flex justify-between items-start mb-2">
                              <h3 className="font-bold text-lg text-white truncate pr-2 group-hover:text-cyan-400 transition">{item.title}</h3>
                              <p className="text-cyan-400 font-bold text-xl whitespace-nowrap drop-shadow-[0_0_5px_rgba(0,209,255,0.4)]">
                                 ₹{item.price}<span className="text-xs text-gray-400 font-normal">{item.isRent && `/${item.rentPeriod}`}</span>
                              </p>
                           </div>
                           
                           <p className="text-gray-400 text-sm mb-4 line-clamp-2 min-h-[2.5rem] flex-1">{item.description}</p>
                           
                           <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                              <div className="flex items-center gap-2">
                                 <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-xs uppercase shadow-inner border border-white/10">
                                   {item.seller?.displayName ? item.seller.displayName[0] : 'U'}
                                 </div>
                                 <div className="flex flex-col">
                                   <span className="text-xs font-semibold text-gray-300">{item.seller?.displayName || 'Unknown'}</span>
                                   <span className="text-[10px] text-gray-500">{formatDistanceToNow(new Date(item.createdAt))} ago</span>
                                 </div>
                              </div>
                              
                              {user.id !== item.seller._id && (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); startChat(item.seller._id, item._id); }}
                                  className="bg-white/10 hover:bg-cyan-500 hover:text-white text-cyan-400 text-xs px-3 py-2 rounded-lg transition-all flex items-center gap-2 border border-cyan-500/30"
                                >
                                  Chat
                                </button>
                              )}
                           </div>
                         </div>
                       </div>
                    ))}
               </div>
            )}
        </>
      )}
      
      {/* FAB with Menu */}
      <div className="fixed bottom-24 md:bottom-12 right-6 flex flex-col items-end gap-3 z-40">
        {showFabMenu && (
          <div className="flex flex-col gap-3 animate-in slide-in-from-bottom-4 duration-200">
             <button onClick={() => navigate('/create')} className="bg-[#18181B] border border-white/10 text-gray-200 px-4 py-2 rounded-xl shadow-xl font-medium flex items-center gap-2 hover:bg-white/10 hover:text-cyan-400 backdrop-blur-md">
               <span>🛍️ Sell Item</span>
             </button>
             <button onClick={() => navigate('/create', { state: { isRent: true } })} className="bg-[#18181B] border border-white/10 text-gray-200 px-4 py-2 rounded-xl shadow-xl font-medium flex items-center gap-2 hover:bg-white/10 hover:text-cyan-400 backdrop-blur-md">
               <span>🏠 Rent Item</span>
             </button>
             <button onClick={() => { navigate('/demands'); setShowFabMenu(false); }} className="bg-[#18181B] border border-white/10 text-gray-200 px-4 py-2 rounded-xl shadow-xl font-medium flex items-center gap-2 hover:bg-white/10 hover:text-cyan-400 backdrop-blur-md">
               <span>📢 Post Demand</span>
             </button>
          </div>
        )}
        <button 
          onClick={() => setShowFabMenu(!showFabMenu)}
          className={`p-4 rounded-full shadow-[0_0_20px_rgba(124,58,237,0.5)] flex items-center justify-center transition-all duration-300 border border-white/20 ${showFabMenu ? 'bg-gray-800 rotate-45' : 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:scale-110'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-white">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>

    </div>
  );
}
