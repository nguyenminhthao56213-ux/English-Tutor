
import React, { useState, useEffect } from 'react';
import { UserStats, LearningRecommendation, TOPICS } from '../types';
import { getLearningRecommendation } from '../services/geminiService';

interface DashboardProps {
  stats: UserStats;
  onNavigateToTopic: (topicId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, onNavigateToTopic }) => {
  const [recommendation, setRecommendation] = useState<LearningRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchRecommendation = async () => {
      if (stats.viewedTopicIds.length === 0 && Object.keys(stats.topicErrorCounts).length === 0) return;

      setIsLoading(true);
      try {
        const viewedTitles = stats.viewedTopicIds.map(id => TOPICS.find(t => t.id === id)?.title || id);

        let mostFrequentErrorTopic = "";
        let maxErrors = -1;
        (Object.entries(stats.topicErrorCounts) as [string, number][]).forEach(([topic, count]) => {
          if (count > maxErrors) {
            maxErrors = count;
            mostFrequentErrorTopic = topic;
          }
        });

        const rec = await getLearningRecommendation({
          viewedTopics: viewedTitles,
          errors: stats.topicErrorCounts,
          mostFrequentErrorTopic
        });
        setRecommendation(rec);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendation();
  }, [stats]);

  const progressPercent = Math.round((stats.viewedTopicIds.length / TOPICS.length) * 100);
  const totalErrors = (Object.values(stats.topicErrorCounts) as number[]).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-xl shadow-slate-200/50 group hover:-translate-y-1 transition-all">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h3 className="text-4xl font-black text-slate-900 mb-1 tracking-tight">{stats.viewedTopicIds.length}</h3>
          <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Chủ điểm đã học</p>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-xl shadow-slate-200/50 group hover:-translate-y-1 transition-all">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2" />
            </svg>
          </div>
          <h3 className="text-4xl font-black text-slate-900 mb-1 tracking-tight">{progressPercent}%</h3>
          <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Tiến độ chương trình</p>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-xl shadow-slate-200/50 group hover:-translate-y-1 transition-all">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-4xl font-black text-slate-900 mb-1 tracking-tight">{totalErrors}</h3>
          <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Lỗi sai ghi nhận</p>
        </div>
      </div>

      {/* AI Roadmap */}
      <div className="bg-slate-900 rounded-[3.5rem] p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] -mr-32 -mt-32 transition-colors group-hover:bg-indigo-500/30"></div>

        <header className="flex items-center gap-4 mb-10 relative z-10">
          <div className="bg-indigo-600 p-4 rounded-[1.5rem] shadow-xl shadow-indigo-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <span className="text-indigo-400 text-xs font-black uppercase tracking-[0.3em]">AI Personalized Roadmap</span>
            <h2 className="text-3xl font-black tracking-tight leading-none mt-1">Lộ trình học tập thông minh</h2>
          </div>
        </header>

        {isLoading ? (
          <div className="space-y-6 animate-pulse relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="h-20 bg-white/5 rounded-3xl"></div>
              <div className="h-20 bg-white/5 rounded-3xl"></div>
            </div>
            <div className="h-24 bg-white/5 rounded-[2rem]"></div>
          </div>
        ) : recommendation ? (
          <div className="space-y-10 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white/5 p-6 rounded-3xl border border-white/5 hover:bg-white/[0.08] transition-colors">
                <h4 className="text-indigo-300 text-[10px] font-black uppercase tracking-widest mb-3">🔥 Khắc phục điểm yếu</h4>
                <p className="text-xl font-bold">{recommendation.weak_point}</p>
              </div>
              <div className="bg-white/5 p-6 rounded-3xl border border-white/5 hover:bg-white/[0.08] transition-colors">
                <h4 className="text-emerald-300 text-[10px] font-black uppercase tracking-widest mb-3">🚀 Bước tiếp theo</h4>
                <p className="text-xl font-bold">{recommendation.next_topic}</p>
              </div>
            </div>

            <div className="bg-indigo-500/10 p-8 rounded-[2.5rem] border border-white/10 relative">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-400 absolute -top-5 -left-2 opacity-30" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
              <p className="text-xl font-medium leading-relaxed italic text-indigo-50">"{recommendation.advice}"</p>
            </div>

            <div className="flex justify-center sm:justify-end">
              <button
                onClick={() => {
                  const nextTopic = TOPICS.find(t => t.title.toLowerCase().includes(recommendation.next_topic.toLowerCase()));
                  if (nextTopic) onNavigateToTopic(nextTopic.id);
                }}
                className="w-full sm:w-auto bg-white text-slate-900 px-12 py-5 rounded-[2rem] font-black text-lg hover:shadow-2xl hover:shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                Học bài tiếp theo thôi!
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center bg-white/5 rounded-[2.5rem] border border-white/5">
            <p className="text-white/60 font-medium text-lg">Hoàn thành 1-2 bài học và trắc nghiệm để AI phân tích lộ trình cho bạn nhé! ✨</p>
          </div>
        )}
      </div>

      {/* Error Details */}
      <div className="bg-white p-8 sm:p-12 rounded-[3.5rem] border-2 border-slate-50 shadow-xl shadow-slate-200/50">
        <header className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-black text-slate-800 tracking-tight">Vùng kiến thức cần cải thiện</h3>
          <div className="h-1 bg-slate-100 flex-grow mx-8 hidden sm:block rounded-full"></div>
        </header>

        {Object.keys(stats.topicErrorCounts).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.entries(stats.topicErrorCounts) as [string, number][]).sort((a, b) => b[1] - a[1]).map(([topic, count]) => (
              <div key={topic} className="flex items-center justify-between p-5 bg-slate-50 rounded-3xl border-2 border-transparent hover:border-rose-100 hover:bg-rose-50 transition-all group">
                <span className="font-bold text-slate-700">{topic}</span>
                <span className="bg-rose-100 text-rose-600 px-4 py-1.5 rounded-full font-black text-xs uppercase group-hover:bg-rose-600 group-hover:text-white transition-colors">
                  {count} lỗi
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-slate-400 font-bold text-lg">Chưa có lỗi sai nào. Phóng tiến thôi! 🚀</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
