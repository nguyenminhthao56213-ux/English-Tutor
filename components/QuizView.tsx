
import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { generateQuiz } from '../services/geminiService';

interface QuizViewProps {
  topicTitle: string;
  onErrorOccurred?: (topicTitle: string) => void;
  onCompletion?: (score: number, total: number) => void;
}

const QuizView: React.FC<QuizViewProps> = ({ topicTitle, onErrorOccurred, onCompletion }) => {
  const [level, setLevel] = useState('Trung bình');
  const [quizData, setQuizData] = useState<QuizQuestion[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const startQuiz = async () => {
    setIsLoading(true);
    setError(null);
    setQuizData(null);
    setCurrentIndex(0);
    setUserAnswers({});
    setIsFinished(false);
    setShowExplanation(false);

    try {
      const data = await generateQuiz(topicTitle, level);
      setQuizData(data.questions);
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tải bài tập.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (option: string) => {
    if (isFinished || showExplanation) return;
    setUserAnswers({ ...userAnswers, [currentIndex]: option });

    const isCorrect = quizData?.[currentIndex]?.correct_answer === option;
    if (!isCorrect && onErrorOccurred) {
      onErrorOccurred(topicTitle);
    }

    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentIndex < (quizData?.length || 0) - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowExplanation(false);
    } else {
      const score = calculateScore();
      if (onCompletion) onCompletion(score, quizData?.length || 0);
      setIsFinished(true);
    }
  };

  const calculateScore = () => {
    if (!quizData) return 0;
    let score = 0;
    quizData.forEach((q, i) => {
      if (userAnswers[i] === q.correct_answer) score++;
    });
    return score;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6 animate-in fade-in duration-700">
        <div className="relative">
          <div className="w-20 h-20 border-8 border-indigo-100 rounded-full"></div>
          <div className="w-20 h-20 border-8 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <div className="text-center">
          <p className="text-2xl font-black text-slate-800 animate-pulse">Đang chuẩn bị thử thách...</p>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">AI đang soạn 20 câu trắc nghiệm cho bạn</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 p-12 rounded-[2.5rem] border-2 border-rose-100 text-center space-y-6 shadow-xl shadow-rose-100/50">
        <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.74-3L13.74 4c-.76-1.333-2.694-1.333-3.48 0L2.73 16c-.76 1.333.19 3 1.74 3z" />
          </svg>
        </div>
        <div>
          <h3 className="text-2xl font-black text-rose-900 mb-2">Không thể tải bài tập</h3>
          <p className="text-rose-700 font-medium">{error}</p>
        </div>
        <button
          onClick={startQuiz}
          className="bg-rose-600 hover:bg-rose-700 text-white px-10 py-4 rounded-2xl font-black text-lg shadow-xl shadow-rose-200 transition-all active:scale-95"
        >
          Thử lại ngay
        </button>
      </div>
    );
  }

  if (!quizData) {
    return (
      <div className="bg-white p-10 sm:p-16 rounded-[3rem] shadow-2xl shadow-slate-200/50 border-2 border-slate-100 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>

        <div className="relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-widest">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Lớp 9 Mastery Quiz
          </div>

          <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">Sẵn sàng chinh phục<br /><span className="text-indigo-600">{topicTitle}</span>?</h2>

          <p className="text-slate-500 font-medium text-lg max-w-md mx-auto">Thử thách 20 câu hỏi được thiết kế riêng cho học sinh lớp 9. Bạn đã nắm vững lý thuyết chưa?</p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 bg-slate-50 p-3 rounded-[2rem] border-2 border-slate-100 w-fit mx-auto">
            {['Dễ', 'Trung bình', 'Khó'].map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className={`px-8 py-3 rounded-2xl font-black text-sm transition-all relative ${level === l
                    ? 'bg-white text-indigo-600 shadow-xl border-indigo-100 border'
                    : 'text-slate-400 hover:text-slate-600'
                  }`}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            onClick={startQuiz}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white px-16 py-6 rounded-[2rem] font-black text-xl shadow-2xl shadow-slate-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-4 mx-auto"
          >
            Bắt đầu thử thách!
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  if (isFinished) {
    const score = calculateScore();
    const percent = (score / quizData.length) * 100;
    const isExcellence = percent >= 80;

    return (
      <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl border-4 border-slate-50 text-center space-y-10 animate-in zoom-in-95 duration-700 overflow-hidden relative">
        {isExcellence && (
          <div className="absolute inset-0 pointer-events-none opacity-30">
            <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-300 rounded-full blur-[60px] animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-32 h-32 bg-indigo-400 rounded-full blur-[60px] animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>
        )}

        <div className="relative z-10">
          <div className={`w-32 h-32 rounded-[2.5rem] flex items-center justify-center mx-auto text-4xl font-black shadow-2xl mb-6 ${isExcellence ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-slate-100 text-slate-800 shadow-slate-100'
            }`}>
            {score}/20
          </div>

          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Kết quả luyện tập</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-3">Độ chính xác: {percent}%</p>
        </div>

        <div className="relative z-10 bg-slate-50 p-8 rounded-[2rem] border-2 border-slate-100">
          <p className="text-2xl font-black text-slate-800 leading-tight">
            {percent >= 80 ? "🌟 Tuyệt đỉnh! Bạn thực sự là bậc thầy." :
              percent >= 60 ? "🔥 Rất tốt! Bạn đang tiến bộ rất nhanh." :
                percent >= 40 ? "📚 Khá ổn! Một chút nỗ lực nữa là hoàn hảo." :
                  "🌱 Đừng nản lòng! Đọc lại lý thuyết và làm lại nhé."}
          </p>
          <p className="text-slate-500 font-medium mt-3 italic">
            Ghi chú: Các lỗi sai của bạn đã được ghi lại để gợi ý lộ trình học tập phù hợp nhất.
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => { setQuizData(null); setIsFinished(false); }}
            className="flex-grow bg-slate-900 hover:bg-slate-800 text-white px-10 py-5 rounded-3xl font-black text-lg shadow-xl shadow-slate-200 transition-all active:scale-95"
          >
            Thử thách lại
          </button>
          <button
            onClick={() => window.location.reload()} // Simplified reset to home
            className="bg-white border-2 border-slate-100 hover:bg-slate-50 text-slate-600 px-10 py-5 rounded-3xl font-black text-lg transition-all"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  const q = quizData[currentIndex];
  const selectedAnswer = userAnswers[currentIndex];
  const progress = ((currentIndex + 1) / quizData.length) * 100;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tiến trình bài làm</span>
            <p className="text-lg font-black text-slate-900">Câu hỏi {currentIndex + 1} / {quizData.length}</p>
          </div>
          <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest border border-indigo-100">
            {level}
          </div>
        </div>

        <div className="w-full bg-slate-50 h-3 rounded-full overflow-hidden border border-slate-100">
          <div className="bg-indigo-600 h-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(79,70,229,0.3)]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="bg-white p-8 sm:p-12 rounded-[3.5rem] shadow-xl shadow-slate-200/50 border-2 border-slate-100">
        <h3 className="text-2xl font-black text-slate-900 mb-10 leading-snug tracking-tight">{q.question}</h3>

        <div className="grid grid-cols-1 gap-4">
          {Object.entries(q.options).map(([key, value]) => {
            const isSelected = selectedAnswer === key;
            const isCorrect = q.correct_answer === key;

            let btnClass = "text-left p-6 rounded-[2rem] border-4 transition-all duration-300 flex items-center gap-5 relative group overflow-hidden ";

            if (showExplanation) {
              if (isCorrect) btnClass += "bg-emerald-50 border-emerald-500 text-emerald-900 scale-[1.02] z-10 shadow-lg shadow-emerald-50";
              else if (isSelected) btnClass += "bg-rose-50 border-rose-500 text-rose-900";
              else btnClass += "bg-white border-transparent text-slate-300 opacity-40";
            } else {
              btnClass += isSelected
                ? "bg-indigo-50 border-indigo-600 text-indigo-950 shadow-lg shadow-indigo-50"
                : "bg-slate-50 border-transparent text-slate-700 hover:bg-white hover:border-slate-200 hover:shadow-md";
            }

            return (
              <button
                key={key}
                disabled={showExplanation}
                onClick={() => handleAnswer(key)}
                className={btnClass}
              >
                <span className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 transition-all ${showExplanation && isCorrect ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-200' :
                    showExplanation && isSelected ? 'bg-rose-500 text-white shadow-xl shadow-rose-200' :
                      isSelected ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white text-slate-400 shadow-sm'
                  }`}>
                  {key}
                </span>
                <span className="font-bold text-lg">{value}</span>

                {showExplanation && isCorrect && (
                  <div className="ml-auto bg-emerald-500 text-white p-2 rounded-full shadow-lg animate-in zoom-in duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="mt-12 p-8 rounded-[2.5rem] bg-slate-900 text-white relative overflow-hidden animate-in slide-in-from-top-6 duration-500 shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>

            <div className="relative z-10 flex items-start gap-4 mb-4">
              <div className="bg-indigo-500/20 p-2 rounded-xl">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-1">Giải thích chi tiết</h4>
                <p className="text-lg font-bold leading-relaxed">{q.explanation}</p>
              </div>
            </div>

            <div className="mt-8 flex justify-center">
              <button
                onClick={nextQuestion}
                className="w-full sm:w-auto bg-white text-slate-900 px-12 py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-4 hover:bg-slate-100 transition-all active:scale-95 shadow-xl"
              >
                {currentIndex === quizData.length - 1 ? 'Xem kết quả chung cuộc' : 'Tiếp tục câu tiếp theo'}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizView;
