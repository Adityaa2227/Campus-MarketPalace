import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Trash2, Search, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DemandManagement() {
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDemands();
  }, [search, currentPage]);

  const fetchDemands = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/admin/demands?page=${currentPage}&search=${search}`);
      setDemands(res.data.demands);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load demands');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(!confirm('Are you sure you want to permanently delete this demand?')) return;
    try {
        await axios.delete(`/api/admin/demands/${id}`);
        toast.success('Demand deleted');
        fetchDemands();
    } catch(err) {
        toast.error('Failed to delete demand');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Demand Management</h2>
            <p className="text-gray-400 text-sm">Monitor and manage student requests</p>
          </div>
       </div>

       {/* Search */}
       <div className="relative max-w-md">
           <input 
             value={search}
             onChange={e => setSearch(e.target.value)}
             placeholder="Search by title..."
             className="w-full bg-[#18181B] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500 transition-colors"
           />
           <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
       </div>

       {/* Table */}
       <div className="bg-[#18181B] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
          <table className="w-full text-left">
             <thead className="bg-white/5 text-gray-400 text-xs uppercase tracking-wider">
                <tr>
                   <th className="p-4 font-semibold">Demand</th>
                   <th className="p-4 font-semibold">User</th>
                   <th className="p-4 font-semibold">Category</th>
                   <th className="p-4 font-semibold">Budget</th>
                   <th className="p-4 font-semibold">Posted</th>
                   <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-white/5">
                {loading ? (
                    <tr>
                        <td colSpan="6" className="p-8 text-center text-gray-500">Loading...</td>
                    </tr>
                ) : demands.length === 0 ? (
                    <tr>
                        <td colSpan="6" className="p-8 text-center text-gray-500">No demands found</td>
                    </tr>
                ) : (
                    demands.map(demand => (
                        <tr key={demand._id} className="hover:bg-white/5 transition-colors group">
                            <td className="p-4">
                                <p className="font-bold text-white truncate max-w-xs" title={demand.title}>{demand.title}</p>
                                <p className="text-xs text-gray-500 truncate max-w-xs">{demand.description}</p>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                                        {demand.user?.displayName?.[0] || 'U'}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm text-gray-300">{demand.user?.displayName || 'Unknown'}</span>
                                        <span className="text-[10px] text-gray-500">{demand.user?.email}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="p-4">
                                <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-medium text-gray-300">
                                    {demand.category}
                                </span>
                            </td>
                            <td className="p-4">
                                <span className="text-cyan-400 font-bold">₹{demand.budget}</span>
                            </td>
                            <td className="p-4 text-sm text-gray-400">
                                {formatDistanceToNow(new Date(demand.createdAt))} ago
                            </td>
                            <td className="p-4 text-right">
                                <button 
                                  onClick={() => handleDelete(demand._id)}
                                  className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
                                  title="Delete Demand"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </td>
                        </tr>
                    ))
                )}
             </tbody>
          </table>
       </div>
       
       {/* Pagination */}
       {totalPages > 1 && (
           <div className="flex justify-center gap-2 mt-4">
               {[...Array(totalPages)].map((_, i) => (
                   <button
                     key={i}
                     onClick={() => setCurrentPage(i + 1)}
                     className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${
                         currentPage === i + 1 
                         ? 'bg-cyan-500 text-white shadow-[0_0_10px_rgba(6,182,212,0.5)]' 
                         : 'bg-[#18181B] border border-white/10 text-gray-400 hover:text-white'
                     }`}
                   >
                       {i + 1}
                   </button>
               ))}
           </div>
       )}
    </div>
  );
}
