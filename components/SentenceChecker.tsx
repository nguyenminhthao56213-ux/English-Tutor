
import React, { useState } from 'react';
import { CorrectionResult } from '../types';
import { correctSentence } from '../services/geminiService';

const SentenceChecker: React.FC = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<CorrectionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await correctSentence(input);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border-2 border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-50 rounded-full blur-3xl -mr-20 -mt-20"></div>

        <header className="relative z-10 mb-8">
          <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Check My Sentence</h2>
          <p className="text-slate-500 font-medium">Viết câu tiếng Anh bất kỳ, mình sẽ chỉnh sửa giúp bạn hoàn thiện hơn!</p>
        </header>

        <div className="relative z-10">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ví dụ: She don't like appls..."
            className="w-full p-6 pr-16 rounded-[2rem] border-4 border-slate-50 focus:border-indigo-500 focus:bg-white bg-slate-50/50 outline-none transition-all min-h-[160px] text-xl font-medium resize-none shadow-inner"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleCheck();
            }}
          />
          <button
            onClick={handleCheck}
            disabled={isLoading || !input.trim()}
            className="absolute bottom-4 right-4 bg-indigo-600 hover:bg-indigo-700 active:scale-90 disabled:bg-slate-200 text-white p-5 rounded-2xl transition-all shadow-xl shadow-indigo-200"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        </div>
        <div className="flex items-center gap-2 mt-4 ml-2">
          <kbd className="px-2 py-1 bg-slate-100 border-b-2 border-slate-200 rounded text-[10px] font-black text-slate-500 uppercase">Ctrl + Enter</kbd>
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">để kiểm tra nhanh</span>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 p-6 rounded-2xl border-2 border-rose-100 text-rose-700 font-bold flex items-center gap-3 animate-in shake duration-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {result && !isLoading && (
        <div className="space-y-8 animate-in zoom-in-95 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[2rem] border-2 border-slate-100 shadow-lg shadow-slate-100/50 space-y-6 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-2 h-full bg-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div>
                <span className="text-xs font-black text-rose-500 uppercase tracking-[0.2em] mb-2 block">Cần lưu ý:</span>
                <p className="text-xl font-bold text-slate-800 bg-rose-50 p-4 rounded-2xl border border-rose-100 line-through decoration-rose-500/50">{input}</p>
                <p className="text-rose-600 font-black mt-3 flex items-center gap-2 text-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {result.error}
                </p>
              </div>
              <div className="pt-6 border-t-2 border-slate-50">
                <span className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-2 block">Nên viết là:</span>
                <p className="text-2xl font-black text-slate-900 bg-emerald-50 p-5 rounded-2xl border-2 border-emerald-100 shadow-sm">{result.correct_sentence}</p>
              </div>
            </div>

            <div className="bg-indigo-600 p-8 rounded-[2rem] shadow-xl shadow-indigo-100 space-y-8 text-white">
              <div>
                <span className="text-xs font-black text-indigo-200 uppercase tracking-[0.2em] mb-3 block">Giải thích từ gia sư:</span>
                <p className="text-lg font-bold leading-relaxed">{result.explanation}</p>
              </div>
              <div className="pt-6 border-t border-indigo-500/50">
                <span className="text-xs font-black text-indigo-200 uppercase tracking-[0.2em] mb-3 block">Ví dụ tương tự:</span>
                <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-sm border border-white/10">
                  <p className="font-black text-xl mb-1">{result.similar_example.en}</p>
                  <p className="text-indigo-100 font-medium italic opacity-80">{result.similar_example.vi}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl flex flex-col md:flex-row items-center gap-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors"></div>
            <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg relative z-10">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="relative z-10 flex-grow text-center md:text-left">
              <p className="font-black text-indigo-400 text-xs uppercase tracking-[0.3em] mb-1">Cố gắng lên!</p>
              <p className="text-2xl font-black italic">"{result.motivation}"</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SentenceChecker;
