
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import TopicCard from './components/TopicCard';
import GrammarView from './components/GrammarView';
import SentenceChecker from './components/SentenceChecker';
import QuizView from './components/QuizView';
import Dashboard from './components/Dashboard';
import ApiKeyModal from './components/ApiKeyModal';
import { GrammarExplanation, TOPICS, GrammarTopic, UserStats } from './types';
import { getGrammarExplanation } from './services/geminiService';

type ViewType = 'grammar' | 'checker' | 'quiz' | 'dashboard';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedTopic, setSelectedTopic] = useState<GrammarTopic>(TOPICS[0]);
  const [explanation, setExplanation] = useState<GrammarExplanation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // API Key State
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [isApiModalOpen, setIsApiModalOpen] = useState(!localStorage.getItem('gemini_api_key'));

  // Initialize stats from localStorage
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('grade9_stats');
    if (saved) return JSON.parse(saved);
    return {
      viewedTopicIds: [],
      topicErrorCounts: {},
      totalQuestionsAnswered: 0
    };
  });

  // Persist stats to localStorage
  useEffect(() => {
    localStorage.setItem('grade9_stats', JSON.stringify(stats));
  }, [stats]);

  const fetchTopicData = useCallback(async (topic: GrammarTopic) => {
    if (!apiKey) {
      setIsApiModalOpen(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await getGrammarExplanation(topic.title);
      setExplanation(data);

      // Track topic view
      setStats(prev => ({
        ...prev,
        viewedTopicIds: prev.viewedTopicIds.includes(topic.id)
          ? prev.viewedTopicIds
          : [...prev.viewedTopicIds, topic.id]
      }));
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi tải dữ liệu.');
      setExplanation(null);
    } finally {
      setIsLoading(false);
    }
  }, [apiKey]);

  useEffect(() => {
    if (currentView === 'grammar' && !explanation) {
      fetchTopicData(selectedTopic);
    }
  }, [selectedTopic, currentView, fetchTopicData, explanation]);

  const handleTopicClick = (topic: GrammarTopic) => {
    if (selectedTopic.id !== topic.id) {
      setSelectedTopic(topic);
      setExplanation(null); // Reset explanation to trigger fetch
    }
    setCurrentView('grammar');
    if (window.innerWidth < 768) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleQuizError = (topicTitle: string) => {
    setStats(prev => {
      const counts = { ...prev.topicErrorCounts };
      counts[topicTitle] = (counts[topicTitle] || 0) + 1;
      return {
        ...prev,
        topicErrorCounts: counts
      };
    });
  };

  const handleQuizCompletion = (score: number, total: number) => {
    setStats(prev => ({
      ...prev,
      totalQuestionsAnswered: prev.totalQuestionsAnswered + total
    }));
  };

  const handleNavigateToTopic = (topicId: string) => {
    const topic = TOPICS.find(t => t.id === topicId);
    if (topic) {
      setSelectedTopic(topic);
      setExplanation(null);
      setCurrentView('grammar');
    }
  };

  const handleSaveApiKey = (key: string) => {
    localStorage.setItem('gemini_api_key', key);
    setApiKey(key);
    setError(null);
  };

  return (
    <Layout
      onOpenSettings={() => setIsApiModalOpen(true)}
      hasApiKey={!!apiKey}
    >
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Topics - Same as before */}
        <aside className="w-full md:w-80 shrink-0">
          <div className="sticky top-28 space-y-4">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${currentView === 'dashboard'
                  ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-200'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-bold">Bảng điều khiển</span>
              </button>

              <button
                onClick={() => setCurrentView('checker')}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${currentView === 'checker'
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span className="font-bold">Sửa lỗi câu</span>
              </button>

              <button
                onClick={() => {
                  setCurrentView('quiz');
                  setExplanation(null);
                }}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${currentView === 'quiz'
                  ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-orange-300'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="font-bold">Làm trắc nghiệm</span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Danh mục bài học</h2>
              </div>
              <div className="space-y-2 max-h-[calc(100vh-25rem)] overflow-y-auto pr-2 custom-scrollbar">
                {TOPICS.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    isActive={selectedTopic.id === topic.id && currentView === 'grammar'}
                    onClick={() => handleTopicClick(topic)}
                  />
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-grow min-h-[600px] transition-all duration-300">
          {currentView === 'dashboard' ? (
            <Dashboard stats={stats} onNavigateToTopic={handleNavigateToTopic} />
          ) : currentView === 'checker' ? (
            <SentenceChecker />
          ) : currentView === 'quiz' ? (
            <QuizView
              topicTitle={selectedTopic.title}
              onErrorOccurred={handleQuizError}
              onCompletion={handleQuizCompletion}
            />
          ) : (
            <>
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-full py-20 space-y-6">
                  <div className="w-16 h-16 border-8 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-slate-800 animate-pulse">Đang soạn nội dung cho bạn...</p>
                    <p className="text-slate-400 font-medium text-xs uppercase tracking-widest mt-1">Vui lòng đợi trong giây lát</p>
                  </div>
                </div>
              ) : error ? (
                <div className="bg-rose-50 p-12 rounded-[2.5rem] border-2 border-rose-100 text-center space-y-6 shadow-xl shadow-rose-100/50">
                  <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.74-3L13.74 4c-.76-1.333-2.694-1.333-3.48 0L2.73 16c-.76 1.333.19 3 1.74 3z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-rose-900 mb-2">Không thể tải bài học</h3>
                    <p className="text-rose-700 font-medium">{error}</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => fetchTopicData(selectedTopic)}
                      className="bg-rose-600 hover:bg-rose-700 text-white px-10 py-4 rounded-2xl font-black text-lg shadow-xl shadow-rose-200 transition-all active:scale-95"
                    >
                      Thử lại ngay
                    </button>
                    <button
                      onClick={() => setIsApiModalOpen(true)}
                      className="bg-white border-2 border-rose-200 text-rose-600 hover:bg-rose-50 px-10 py-4 rounded-2xl font-black text-lg transition-all"
                    >
                      Kiểm tra API Key
                    </button>
                  </div>
                </div>
              ) : explanation ? (
                <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
                  <GrammarView
                    data={explanation}
                    topicTitle={selectedTopic.title}
                    onStartQuiz={() => setCurrentView('quiz')}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[500px] text-slate-300 space-y-6 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <p className="font-bold text-lg text-slate-400">Chọn một chủ điểm bên trái để bắt đầu bài học</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ApiKeyModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        onSave={handleSaveApiKey}
        initialKey={apiKey}
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </Layout>
  );
};

export default App;
