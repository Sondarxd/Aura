import React from 'react';

// Fondo y marca compartidos por las pantallas fuera del panel.
export const AuthShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-[#0B1C30] via-[#091426] to-[#1E293B] text-white flex flex-col p-4 sm:p-6 lg:p-8 relative overflow-hidden">
    <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#D9531E]/20 rounded-full blur-3xl pointer-events-none" />
    <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#3B82F6]/15 rounded-full blur-3xl pointer-events-none" />
    <header className="max-w-md w-full mx-auto flex items-center justify-center pt-6 z-10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-[#D9531E] flex items-center justify-center bg-[#0B1C30] shadow-lg">
          <div className="w-3.5 h-3.5 rounded-full bg-[#D9531E]" />
        </div>
        <div>
          <h1 className="font-extrabold text-xl tracking-tight text-white">Aura HR</h1>
          <p className="text-xs text-white/60">Plataforma de Clima & Cultura Organizacional</p>
        </div>
      </div>
    </header>
    <main className="max-w-md w-full mx-auto my-auto z-10 py-8">{children}</main>
  </div>
);

export const inputClass =
  'w-full px-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-sm text-[#0B1C30] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#D9531E] focus:ring-2 focus:ring-[#D9531E]/20 transition-all';

export const primaryButtonClass =
  'w-full py-3 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white font-bold text-sm shadow-md transition-all disabled:opacity-70 cursor-pointer';
