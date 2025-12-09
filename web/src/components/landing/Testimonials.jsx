import React from 'react';

export default function Testimonials() {
  const reviews = [
    {
      id: 1,
      name: 'Alex Johnson',
      role: 'Computer Science, Year 3',
      text: 'Sold my old drafter and textbooks in less than 2 hours. Much better than spamming WhatsApp groups!',
      avatar: 'A'
    },
    {
      id: 2,
      name: 'Priya Sharma',
      role: 'Architecture, Year 2',
      text: 'Found a senior selling exactly the model making kit I needed. Saved me a trip to the city and 40% cash.',
      avatar: 'P'
    },
    {
      id: 3,
      name: 'Rahul Verma',
      role: 'MBA, Year 1',
      text: 'The verified student badge gives me peace of mind. I know exactly who I am dealing with on campus.',
      avatar: 'R'
    }
  ];

  return (
    <section className="py-20 relative z-10 w-full max-w-7xl mx-auto px-6 border-t border-white/5">
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-white mb-4">
          Student Stories
        </h2>
        <p className="text-gray-400">Join thousands of students saving money every day.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((r) => (
          <div key={r.id} className="glass-card p-8 rounded-2xl relative hover:-translate-y-2 transition-transform duration-300">
             <div className="absolute top-4 right-6 text-6xl text-white/5 font-serif">"</div>
             <p className="text-gray-300 mb-6 relative z-10 italic">
               "{r.text}"
             </p>
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 p-[2px]">
                   <div className="w-full h-full rounded-full bg-[#18181B] flex items-center justify-center font-bold text-white">
                     {r.avatar}
                   </div>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{r.name}</h4>
                  <p className="text-xs text-cyan-400">{r.role}</p>
                </div>
             </div>
          </div>
        ))}
      </div>
    </section>
  );
}
