
import React, { useState, useEffect } from 'react';
import { GrammarExplanation } from '../types';
import { getCompletionMotivation } from '../services/geminiService';

interface GrammarViewProps {
  data: GrammarExplanation;
  topicTitle: string;
  onStartQuiz: () => void;
}

const GrammarView: React.FC<GrammarViewProps> = ({ data, topicTitle, onStartQuiz }) => {
  const [motivation, setMotivation] = useState<string>('');

  useEffect(() => {
    const fetchMotivation = async () => {
      try {
        const msg = await getCompletionMotivation();
        setMotivation(msg);
      } catch (e) {
        console.error("Failed to fetch motivation", e);
      }
    };
    fetchMotivation();
  }, [topicTitle]);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* Header Section */}
      <div className="border-b-2 border-slate-100 pb-8 Section-Header">
        <div className="flex items-center gap-3 mb-4">
          <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest">Global Success Lớp 9</span>
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-6 tracking-tight leading-tight">{topicTitle}</h2>
        <div className="bg-gradient-to-br from-indigo-50 to-white p-8 rounded-[2rem] border-2 border-indigo-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-200/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <p className="text-xl text-indigo-950 leading-relaxed font-semibold relative z-10">
            {data.summary}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        <div className="space-y-6">
          <h3 className="flex items-center gap-3 text-2xl font-black text-slate-800">
            <span className="bg-indigo-600 text-white w-10 h-10 rounded-2xl flex items-center justify-center text-lg shadow-lg shadow-indigo-100">1</span>
            Cách sử dụng
          </h3>
          <ul className="space-y-4">
            {data.usage.map((use, idx) => (
              <li key={idx} className="flex items-start gap-4 p-5 bg-white rounded-2xl border-2 border-slate-50 shadow-sm hover:border-indigo-100 transition-all group">
                <div className="mt-1.5 w-2 h-2 rounded-full bg-indigo-400 group-hover:scale-125 transition-transform shrink-0" />
                <span className="text-slate-700 font-medium leading-relaxed">{use}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <h3 className="flex items-center gap-3 text-2xl font-black text-slate-800">
            <span className="bg-emerald-500 text-white w-10 h-10 rounded-2xl flex items-center justify-center text-lg shadow-lg shadow-emerald-50">2</span>
            Ví dụ minh họa
          </h3>
          <div className="space-y-4">
            {data.examples.map((ex, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border-l-8 border-emerald-500 shadow-md border-y border-r border-slate-50 hover:-translate-y-1 transition-transform">
                <p className="text-xl font-black text-slate-900 mb-2">{ex.en}</p>
                <div className="h-px bg-slate-100 w-12 mb-2"></div>
                <p className="text-slate-500 font-medium italic">{ex.vi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Insight Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-rose-50 p-8 rounded-[2rem] border-2 border-rose-100 relative group overflow-hidden">
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-rose-200/30 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
          <h4 className="flex items-center gap-2 text-rose-800 font-black mb-4 uppercase text-xs tracking-[0.2em] relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Lỗi thường gặp
          </h4>
          <p className="text-rose-950 font-bold leading-relaxed relative z-10 text-lg">{data.common_mistake}</p>
        </div>

        <div className="bg-amber-50 p-8 rounded-[2rem] border-2 border-amber-100 relative group overflow-hidden">
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-amber-200/30 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
          <h4 className="flex items-center gap-2 text-amber-800 font-black mb-4 uppercase text-xs tracking-[0.2em] relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.477.859h4z" />
            </svg>
            Mẹo ghi nhớ
          </h4>
          <p className="text-amber-950 font-bold leading-relaxed relative z-10 text-lg">{data.quick_tip}</p>
        </div>
      </section>

      {/* Motivation & CTA */}
      <div className="bg-white border-2 border-slate-100 rounded-[2.5rem] p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl shadow-slate-100/50">
        <div className="flex items-center gap-6">
          <div className="bg-indigo-600 text-white w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 shadow-xl shadow-indigo-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-1">Lời nhắn từ gia sư</p>
            <p className="text-slate-900 font-black text-xl leading-tight italic">"{motivation || 'Cố gắng lên, bạn đang làm rất tốt!'}"</p>
          </div>
        </div>

        <button
          onClick={onStartQuiz}
          className="w-full lg:w-auto bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-10 py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 shadow-2xl shadow-orange-200 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Luyện tập ngay 20 câu!
        </button>
      </div>
    </div>
  );
};

export default GrammarView;
