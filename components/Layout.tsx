
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  onOpenSettings: () => void;
  hasApiKey: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, onOpenSettings, hasApiKey }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-indigo-100 shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-1">Grade 9 English</h1>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Global Success AI Tutor</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={onOpenSettings}
                className={`group flex items-center gap-2 px-4 py-2 rounded-2xl font-bold transition-all ${!hasApiKey
                    ? 'bg-red-50 text-red-600 border-red-200 border-2 hover:bg-red-100'
                    : 'bg-slate-100 text-slate-600 border-transparent border-2 hover:bg-slate-200'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${!hasApiKey ? 'animate-pulse' : 'text-slate-400 group-hover:rotate-90 transition-transform'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="hidden lg:inline text-sm">
                  {!hasApiKey ? 'Lấy API key để sử dụng app' : 'Cấu hình AI'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-medium text-slate-400">
            © {new Date().getFullYear()} English Tutor App • Grade 9 Global Success Specialization
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
