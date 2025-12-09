import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth(); // Assuming refreshUser exists, if not we rely on local state
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get('/listings?category=All');
        let found = res.data.find(i => i._id === id);
        if(!found) {
             try {
                const direct = await axios.get(`/listings/${id}`);
                found = direct.data;
             } catch(e) { }
        }
        setItem(found);
        
        // Check if saved
        if (user && user.savedListings && user.savedListings.includes(id)) {
            setIsSaved(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id, user]);

  const handleChat = async () => {
     try {
       const res = await axios.post('/chats', { targetId: item.seller._id });
       navigate('/chat', { state: { activeChatId: res.data._id } });
     } catch (e) {
       console.error(e);
       navigate('/chat');
     }
  };

  const toggleSave = async () => {
      setSaving(true);
      try {
          const res = await axios.post(`/listings/${id}/save`);
          setIsSaved(res.data.isSaved);
          toast.success(res.data.isSaved ? 'Item saved' : 'Item unsaved');
          // refreshUser(); // Optional: if we want to sync global user state
      } catch(err) {
          toast.error('Error saving listing');
      } finally {
          setSaving(false);
      }
  };

  const handleDelete = async () => {
      if(!confirm('Are you sure you want to delete this listing?')) return;
      try {
          await axios.delete(`/listings/${id}`);
          toast.success('Listing deleted');
          navigate('/home');
      } catch(err) {
          toast.error('Failed to delete listing');
      }
  };

  if(!item && !loading) return <div className="text-center text-white pt-20">Item not found</div>;
  if(loading) return <div className="text-center text-white pt-20">Loading...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
       {/* Left: Image Carousel */}
       <div className="space-y-4">
          <div className="aspect-square glass-card rounded-3xl overflow-hidden p-2 relative group">
             {item.images && item.images.length > 0 ? (
                <img src={item.images[activeImage] || item.images[0]} className="w-full h-full object-cover rounded-2xl transition-all duration-500" />
             ) : (
                <div className="w-full h-full bg-white/5 flex items-center justify-center text-gray-500">No Image</div>
             )}
             <div className="absolute top-4 left-4">
                <span className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg backdrop-blur-md ${item.isRent ? 'bg-purple-600 text-white' : 'bg-cyan-600 text-white'}`}>
                   {item.isRent ? 'RENTAL' : 'FOR SALE'}
                </span>
             </div>
             
             {/* Save Button */}
             <button 
                onClick={toggleSave}
                disabled={saving}
                className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md shadow-lg transition-all ${isSaved ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
             </button>
          </div>
          
          {/* Thumbnails */}
          {item.images && item.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                 {item.images.map((img, i) => (
                    <div 
                      key={i} 
                      onClick={() => setActiveImage(i)}
                      className={`w-20 h-20 rounded-xl overflow-hidden glass border-2 transition cursor-pointer ${activeImage === i ? 'border-cyan-400 opacity-100 scale-105' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    >
                       <img src={img} className="w-full h-full object-cover"/>
                    </div>
                 ))}
              </div>
          )}
       </div>

       {/* Right: Details */}
       <div className="space-y-6">
          <div className="glass-card p-6 md:p-8 space-y-4 relative overflow-hidden">
             {/* Background Blob */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full translate-x-10 -translate-y-10"></div>

             <div className="flex justify-between items-start">
                <div>
                   <h1 className="text-3xl font-bold text-white mb-2 leading-tight">{item.title}</h1>
                   <div className="flex items-center gap-3 text-sm text-gray-400">
                      <span className="bg-white/10 px-2 py-0.5 rounded text-xs">{item.category}</span>
                      <span>•</span>
                      <span>Posted {formatDistanceToNow(new Date(item.createdAt))} ago</span>
                   </div>
                </div>
                <div className="text-right">
                   <p className="text-2xl font-bold text-cyan-400">
                      ₹{item.price}
                      {item.isRent && <span className="text-sm text-gray-400 font-normal"> / {item.rentPeriod || 'day'}</span>}
                   </p>
                </div>
             </div>

             <div className="h-px bg-white/10 my-4"></div>

             <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                <p className="text-gray-300 leading-relaxed whitespace-pre-line">
                   {item.description}
                </p>
             </div>
          </div>

          <div className="glass-card p-6 flex flex-col gap-4">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 p-[2px]">
                       <div className="w-full h-full rounded-full bg-[#18181B] overflow-hidden">
                          {item.seller?.profileImage ? (
                             <img src={item.seller.profileImage} className="w-full h-full object-cover"/>
                          ) : (
                             <div className="w-full h-full flex items-center justify-center text-white font-bold">{item.seller?.displayName?.[0]}</div>
                          )}
                       </div>
                    </div>
                    <div>
                       <h3 className="font-bold text-white text-lg">{item.seller?.displayName}</h3>
                       <p className="text-xs text-green-400 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span> Verified Student
                       </p>
                    </div>
                </div>
             </div>
             
             {/* Action Buttons */}
             <div className="grid grid-cols-1 gap-3 pt-2">
                 {user?.id !== item.seller._id ? (
                    item.status === 'sold' || item.status === 'rented' ? (
                       <button disabled className="w-full px-6 py-3 bg-gray-700 text-gray-400 rounded-xl cursor-not-allowed font-bold">
                          ITEM {item.status.toUpperCase()}
                       </button>
                    ) : (
                      <button 
                        onClick={handleChat}
                        className="w-full px-6 py-3 bg-white/10 hover:bg-cyan-500 hover:text-black hover:font-bold text-cyan-400 border border-cyan-500/30 rounded-xl transition-all shadow-[0_0_15px_rgba(0,209,255,0.1)] font-medium"
                      >
                         Send Message
                      </button>
                    )
                 ) : (
                    <div className="grid grid-cols-2 gap-4">
                        {item.status !== 'sold' && item.status !== 'rented' && (
                          <button 
                             onClick={async () => {
                                if(confirm('Mark this item as completed?')) {
                                   try {
                                      await axios.post(`/listings/${item._id}/complete`);
                                      toast.success('Listing marked as completed!');
                                      setTimeout(() => window.location.reload(), 1000);
                                   } catch(e) { toast.error('Failed to update'); }
                                }
                             }}
                             className="px-6 py-3 bg-green-500/20 hover:bg-green-500 text-green-400 hover:text-white border border-green-500/30 rounded-xl transition-all font-bold"
                          >
                             Mark {item.isRent ? 'Rented' : 'Sold'}
                          </button>
                        )}
                        <button 
                           onClick={() => navigate(`/edit/${item._id}`)}
                           className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl transition-all font-bold"
                        >
                           Edit
                        </button>
                        <button 
                           onClick={handleDelete}
                           className="px-6 py-3 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/30 rounded-xl transition-all font-bold"
                        >
                           Delete Item
                        </button>
                    </div>
                 )}
             </div>
          </div>

          <div className="glass p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 flex gap-3">
             <span className="text-2xl">🎓</span>
             <div>
                <p className="text-yellow-200 font-bold text-sm">Campus Restricted</p>
                <p className="text-yellow-200/60 text-xs">This listing is only visible to verified students of {user.campusId}.</p>
             </div>
          </div>
       </div>
    </div>
  );
}
