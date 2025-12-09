import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function CreateListing() {
  const { id } = useParams();
  const location = useLocation();
  const isEdit = !!id;
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Electronics',
    isRent: location.state?.isRent || false, // Check location state first
    rentPeriod: 'Day'
  });
  // Image State (Array, max 2)
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const categories = ['Electronics', 'Books', 'Room Essentials', 'Cycles/Scooters', 'Fashion', 'Sports', 'Others'];

  useEffect(() => {
     if(isEdit) {
        const fetchListing = async () => {
           try {
              const res = await axios.get('/listings?category=All');
              // Fallback fetch if needed, similar to Detail page logic
              let found = res.data.find(i => i._id === id);
              if(!found) {
                 try {
                    const direct = await axios.get(`/listings/${id}`);
                    found = direct.data;
                 } catch(e) {}
              }
              
              if(found) {
                 setFormData({
                    title: found.title,
                    description: found.description,
                    price: found.price,
                    category: found.category,
                    isRent: found.isRent,
                    rentPeriod: found.rentPeriod || 'Day'
                 });
                 setImages(found.images || []);
              }
           } catch(e) {
              console.error(e);
           }
        };
        fetchListing();
     }
  }, [id, isEdit]);

  const handleImageUpload = async (e) => {
    if (images.length >= 2) return toast.error('Max 2 images allowed');
    
    const file = e.target.files[0];
    if (!file) return;

    const body = new FormData();
    body.append('image', file);

    setUploading(true);
    try {
      const res = await axios.post('/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImages(prev => [...prev, res.data.url]);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
      setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        images: images 
      };
      
      if (isEdit) {
         await axios.patch(`/listings/${id}`, payload);
         toast.success('Listing updated successfully!');
      } else {
         await axios.post('/listings', payload);
         toast.success('Listing created successfully!');
      }
      
      navigate('/home');
    } catch (err) {
      toast.error(`Failed to ${isEdit ? 'update' : 'create'} listing`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-0">
      <div className="glass-card p-6 md:p-8">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-8">
           {isEdit ? 'Edit Listing' : 'Create New Listing'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Image Upload Grid */}
          <div className="grid grid-cols-2 gap-4">
              {/* Existing Images */}
              {images.map((img, idx) => (
                  <div key={idx} className="relative group/img h-48 border border-white/20 rounded-2xl overflow-hidden">
                      <img src={img} className="w-full h-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 rounded-lg text-white opacity-0 group-hover/img:opacity-100 transition-opacity shadow-lg"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                      <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded text-[10px] text-white backdrop-blur-sm">
                          Image {idx + 1}
                      </div>
                  </div>
              ))}

              {/* Upload Button (if < 2) */}
              {images.length < 2 && (
                   <label className="h-48 border border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group relative">
                      {uploading ? (
                          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                          <>
                             <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition border border-white/10 group-hover:border-cyan-500/50">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-cyan-400">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                             </div>
                             <span className="text-sm text-gray-400 font-medium">Add Image</span>
                             <span className="text-[10px] text-gray-600 mt-1">{images.length}/2 Uploaded</span>
                          </>
                      )}
                      <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" disabled={uploading} />
                   </label>
              )}
          </div>

          <div className="space-y-1">
             <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Title</label>
             <input 
               placeholder="e.g. Engineering Graphics Kit"
               className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all font-medium"
               value={formData.title}
               onChange={e => setFormData({...formData, title: e.target.value})}
               required
             />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-xl p-1 flex relative">
               <button
                  type="button"
                  onClick={() => setFormData({...formData, isRent: false})}
                  className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${!formData.isRent ? 'bg-cyan-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
               >
                  Sell
               </button>
               <button
                  type="button"
                  onClick={() => setFormData({...formData, isRent: true})}
                  className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${formData.isRent ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
               >
                  Rent
               </button>
            </div>

            <div className="space-y-1">
               <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Category</label>
               <select 
                 className="w-full bg-[#18181B] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-all cursor-pointer"
                 value={categories.includes(formData.category) ? formData.category : 'Others'}
                 onChange={e => {
                    const val = e.target.value;
                    setFormData({...formData, category: val === 'Others' ? '' : val})
                 }}
               >
                 {categories.map(c => <option key={c} value={c}>{c}</option>)}
               </select>
               
               {(!categories.includes(formData.category) || formData.category === '' || categories.includes(formData.category) && formData.category === 'Others') && (
                  <input
                    placeholder="Specify Category (e.g. Phone, Calculator)"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all mt-2"
                    value={categories.includes(formData.category) ? '' : formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    required
                  />
               )}
            </div>
          </div>

          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                 {formData.isRent ? 'Rent Amount' : 'Selling Price'}
              </label>
              <div className="relative">
                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                 <input 
                   placeholder="0.00"
                   type="number"
                   className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all font-mono"
                   value={formData.price}
                   onChange={e => setFormData({...formData, price: e.target.value})}
                   required
                 />
              </div>
            </div>
            
            {formData.isRent && (
              <div className="w-1/3 space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Per</label>
                <select 
                   className="w-full bg-[#18181B] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-all font-mono"
                   value={formData.rentPeriod}
                   onChange={e => setFormData({...formData, rentPeriod: e.target.value})}
                >
                   <option value="Hour">Hour</option>
                   <option value="Day">Day</option>
                   <option value="Week">Week</option>
                   <option value="Month">Month</option>
                </select>
              </div>
            )}
          </div>

          <div className="space-y-1">
             <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Description</label>
             <textarea 
               placeholder="Describe item condition, reason for selling/renting..."
               rows={4}
               className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all resize-none"
               value={formData.description}
               onChange={e => setFormData({...formData, description: e.target.value})}
               required
             />
          </div>

          <button
             type="submit"
             disabled={uploading}
             className="w-full py-4 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-xl text-white font-bold text-lg shadow-[0_0_20px_rgba(0,209,255,0.3)] hover:shadow-[0_0_30px_rgba(0,209,255,0.5)] hover:scale-[1.01] active:scale-95 transition-all duration-300 disabled:opacity-50"
          >
             {isEdit ? 'Save Changes' : 'Post Listing'}
          </button>

        </form>
      </div>
    </div>
  );
}
