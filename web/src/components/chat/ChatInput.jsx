import { useState, useEffect } from 'react';
import { Paperclip, DollarSign, Send } from 'lucide-react';
import axios from 'axios';

export default function ChatInput({ onSend }) {
  const [msg, setMsg] = useState('');
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [showAttachModal, setShowAttachModal] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [myListings, setMyListings] = useState([]);

  useEffect(() => {
      if(showAttachModal) {
          axios.get('/listings/my-listings').then(res => setMyListings(res.data)).catch(console.error);
      }
  }, [showAttachModal]);

  const send = (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    onSend(msg); // Default text message
    setMsg('');
  };

  const handleSendOffer = () => {
    if (!offerAmount) return;
    onSend(`Offered ₹${offerAmount}`, 'offer', Number(offerAmount));
    setShowOfferModal(false);
    setOfferAmount('');
  };

  const handleAttachListing = (listing) => {
      // Send attachment type message
      // Note: onSend needs to support 4th arg or object?
      // Let's modify onSend signature in Chat.jsx if need be, OR pass object.
      // Current Chat.jsx signature: (text, type, offerAmount)
      // We'll overload it via object in Chat.jsx update later or assume object support?
      // Actually Chat.jsx uses: sendMessage = async (text, type = 'text', offerAmount = null)
      // I can add 4th arg or change structure.
      // Let's pass null text, 'listing', null amount, attachmentObj.
      // Wait, I need to update Chat.jsx sendMessage function signature.

      // Let's assume I will update Chat.jsx to accept (text, type, offerAmount, attachment)
      onSend('', 'listing', null, {
          listingId: listing._id,
          title: listing.title,
          price: listing.price,
          image: listing.images?.[0]
      });
      setShowAttachModal(false);
  };

  return (
    <div className="p-4 border-t border-white/5 bg-[#18181B]/80 backdrop-blur-md relative">

      {/* Offer Modal */}
      {showOfferModal && (
        <div className="absolute bottom-full left-0 w-full md:w-96 p-4 mb-2 bg-[#18181B] border border-white/10 rounded-2xl shadow-2xl flex flex-col gap-3 animate-in slide-in-from-bottom-2 z-20">
           <div className="flex justify-between items-center">
              <h3 className="text-white font-bold flex items-center gap-2"><DollarSign size={16} /> Make an Offer</h3>
              <button onClick={() => setShowOfferModal(false)} className="text-gray-400 hover:text-white">✕</button>
           </div>
           <input
             type="number"
             placeholder="Enter amount (₹)"
             className="w-full bg-white/5 border border-white/10 rounded p-2 text-white focus:ring-1 focus:ring-cyan-500"
             value={offerAmount}
             onChange={e => setOfferAmount(e.target.value)}
           />
           <button
             onClick={handleSendOffer}
             className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded hover:shadow-[0_0_15px_rgba(0,180,255,0.4)] transition"
           >
             Send Offer
           </button>
        </div>
      )}

      {/* Attach Modal */}
      {showAttachModal && (
        <div className="absolute bottom-full left-10 w-full md:w-96 max-h-96 overflow-y-auto p-4 mb-2 bg-[#18181B] border border-white/10 rounded-2xl shadow-2xl flex flex-col gap-3 animate-in slide-in-from-bottom-2 z-20">
           <div className="flex justify-between items-center sticky top-0 bg-[#18181B] pb-2 border-b border-white/5">
              <h3 className="text-white font-bold flex items-center gap-2"><Paperclip size={16} /> Attach Listing</h3>
              <button onClick={() => setShowAttachModal(false)} className="text-gray-400 hover:text-white">✕</button>
           </div>
           <div className="space-y-2">
               {myListings.length === 0 ? <p className="text-gray-500 text-sm">No listings found.</p> : myListings.map(l => (
                   <div key={l._id} onClick={() => handleAttachListing(l)} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded cursor-pointer transition">
                       <img src={l.images?.[0]} className="w-10 h-10 rounded object-cover" />
                       <div className="overflow-hidden">
                           <h4 className="text-white text-sm font-bold truncate">{l.title}</h4>
                           <p className="text-cyan-400 text-xs">₹{l.price}</p>
                       </div>
                   </div>
               ))}
           </div>
        </div>
      )}

      <form onSubmit={send} className="flex gap-2 items-center">
        <button
          type="button"
          onClick={() => setShowAttachModal(!showAttachModal)}
          className="p-3 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition border border-white/5"
          title="Attach Content"
        >
          <Paperclip size={20} />
        </button>

        <button
          type="button"
          onClick={() => setShowOfferModal(!showOfferModal)}
          className="p-3 rounded-xl bg-white/5 text-cyan-400 hover:bg-cyan-500/20 transition border border-white/5 font-bold"
          title="Make an Offer"
        >
          <DollarSign size={20} />
        </button>

        <div className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-1 flex items-center focus-within:border-cyan-500/50 transition">
             <input
              className="flex-1 bg-transparent border-none text-white focus:ring-0 placeholder-gray-500 h-10 outline-none"
              placeholder="Type a message..."
              value={msg}
              onChange={e => setMsg(e.target.value)}
            />
        </div>

        <button
          type="submit"
          className="p-3 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg hover:shadow-cyan-500/20 transition-all active:scale-95 flex items-center justify-center"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
