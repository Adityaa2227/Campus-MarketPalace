import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Eye, Trash2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function ListingModeration() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchListings();
  }, [search, statusFilter, page]);

  const fetchListings = async () => {
    setLoading(true);
    try {
       const res = await axios.get('/admin/listings', {
           params: { search, status: statusFilter, page }
       });
       setListings(res.data.listings);
       setTotalPages(res.data.totalPages);
    } catch(err) {
       console.error(err);
    } finally {
       setLoading(false);
    }
  };

  const handleDelete = async (id) => {
     if(!confirm('Permanently delete this listing?')) return;
     try {
         await axios.delete(`/admin/listings/${id}`);
         fetchListings();
     } catch(e) { toast.error('Failed'); }
  };

  const handleStatus = async (id, status) => {
      try {
          await axios.patch(`/admin/listings/${id}/status`, { status });
          fetchListings();
      } catch(e) { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Listings Moderation</h1>
       </div>
       {/* Filters */}
       <div className="glass-card p-4 flex gap-4">
          <div className="flex-1 relative">
             <Search className="absolute left-3 top-3 text-gray-500 w-4 h-4" />
             <input 
               className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
               placeholder="Search items..."
               value={search}
               onChange={e => setSearch(e.target.value)}
             />
          </div>
          <select 
             className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none"
             value={statusFilter}
             onChange={e => setStatusFilter(e.target.value)}
          >
             <option value="all">All Status</option>
             <option value="available">Active</option>
             <option value="sold">Sold</option>
             <option value="suspended">Suspended</option>
          </select>
       </div>

       {/* Grid */}
       {loading ? (
          <div className="text-center py-20 text-gray-500">Loading listings...</div>
       ) : listings.length === 0 ? (
          <div className="text-center py-20 text-gray-500">No listings found matching criteria.</div>
       ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {listings.map(item => (
                <div key={item._id} className="glass-card group flex flex-col overflow-hidden relative">
                   {/* Status Badge */}
                   <div className="absolute top-2 left-2 z-10 px-2 py-1 bg-black/60 backdrop-blur rounded text-xs text-white uppercase font-bold">
                      {item.status}
                   </div>

                   <div className="h-48 bg-black/50 relative overflow-hidden">
                      {item.images?.[0] ? (
                         <img src={item.images[0]} className="w-full h-full object-cover transition duration-500 group-hover:scale-110"/>
                      ) : (
                         <div className="flex items-center justify-center h-full text-gray-600">No Image</div>
                      )}
                      {/* Hover Actions Overlay */}
                      <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 gap-2">
                          <button onClick={() => window.open(`/listing/${item._id}`, '_blank')} className="px-4 py-2 bg-white/10 rounded-full hover:bg-white text-white hover:text-black font-bold text-xs flex items-center gap-2 transition">
                             <Eye className="w-3 h-3"/> View Live
                          </button>
                      </div>
                   </div>

                   <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-white font-bold truncate mb-1">{item.title}</h3>
                      <p className="text-cyan-400 font-bold mb-2">₹{item.price}</p>
                      
                      <div className="text-xs text-gray-400 mb-4 flex items-center gap-2">
                         <span>By {item.seller?.displayName || 'Unknown'}</span>
                         <span>•</span>
                         <span>{formatDistanceToNow(new Date(item.createdAt))} ago</span>
                      </div>

                      <div className="mt-auto flex gap-2 border-t border-white/5 pt-4">
                         {item.status !== 'suspended' && (
                             <button 
                               onClick={() => handleStatus(item._id, 'suspended')}
                               className="flex-1 py-1.5 bg-yellow-500/10 text-yellow-500 rounded text-xs font-bold hover:bg-yellow-500 hover:text-black transition"
                             >
                               Suspend
                             </button>
                         )}
                         <button 
                           onClick={() => handleDelete(item._id)}
                           className="flex-1 py-1.5 bg-red-500/10 text-red-500 rounded text-xs font-bold hover:bg-red-500 hover:text-white transition"
                         >
                           Delete
                         </button>
                      </div>
                   </div>
                </div>
             ))}
          </div>
       )}

       {/* Pagination */}
       <div className="flex justify-center gap-2 mt-8">
           <button disabled={page <= 1} onClick={() => setPage(p => p-1)} className="px-4 py-2 glass rounded hover:bg-white/10 disabled:opacity-50">Previous</button>
           <span className="px-4 py-2 text-gray-400">Page {page} of {totalPages}</span>
           <button disabled={page >= totalPages} onClick={() => setPage(p => p+1)} className="px-4 py-2 glass rounded hover:bg-white/10 disabled:opacity-50">Next</button>
       </div>
    </div>
  );
}
