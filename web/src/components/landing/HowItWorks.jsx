import React from 'react';

export default function HowItWorks() {
  const steps = [
    {
      id: 1,
      title: 'Verify Campus ID',
      desc: 'Sign up with your college email. We verify every user to ensure a safe, student-only community.',
      icon: '🛡️'
    },
    {
      id: 2,
      title: 'List or Request',
      desc: 'Snap a photo to sell items, or post a demand for something you need. It’s that easy.',
      icon: '📸'
    },
    {
      id: 3,
      title: 'Chat & Meet',
      desc: 'Chat securely within the app and meet on campus to exchange items. No shipping hassles.',
      icon: '🤝'
    }
  ];

  return (
    <section className="py-20 relative z-10 w-full max-w-7xl mx-auto px-6">
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-4">
          How It Works
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg">
          Zero friction. Maximum trust. Designed for the busy student life.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center relative">
         {/* Connector Line (Desktop) */}
         <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-1 bg-gradient-to-r from-cyan-900/50 via-purple-900/50 to-cyan-900/50 -z-10 rounded-full"></div>

         {steps.map((step) => (
           <div key={step.id} className="relative group">
              <div className="w-24 h-24 mx-auto glass rounded-full flex items-center justify-center text-4xl mb-6 border border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform duration-300 relative">
                 <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 {step.icon}
                 <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-cyan-600 text-white font-bold flex items-center justify-center border border-black text-sm">
                   {step.id}
                 </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">{step.title}</h3>
              <p className="text-gray-400 leading-relaxed px-4">
                {step.desc}
              </p>
           </div>
         ))}
      </div>
    </section>
  );
}
