
import React, { useState, useEffect } from 'react';

interface ApiKeyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (key: string) => void;
    initialKey?: string;
}

const MODELS = [
    { id: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash', desc: 'Nhanh & Tiết kiệm', badge: 'Default' },
    { id: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro', desc: 'Thông minh & Chính xác', badge: 'Mạnh mẽ' },
    { id: 'gemini-2.0-flash-exp', label: 'Gemini 2.0 Flash', desc: 'Thế hệ mới nhất', badge: 'Mới' }
];

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave, initialKey = '' }) => {
    const [key, setKey] = useState(initialKey);
    const [selectedModel, setSelectedModel] = useState(() => localStorage.getItem('selected_model') || MODELS[0].id);
    const [error, setError] = useState('');

    useEffect(() => {
        setKey(initialKey);
    }, [initialKey]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!key.trim()) {
            setError('Vui lòng nhập API Key.');
            return;
        }
        if (!key.startsWith('AIza')) {
            setError('API Key không hợp lệ (phải bắt đầu bằng AIza).');
            return;
        }
        setError('');
        localStorage.setItem('selected_model', selectedModel);
        onSave(key.trim());
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 sm:p-10">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Cấu hình AI Tutor</h2>
                        <button
                            onClick={onClose}
                            className="p-3 hover:bg-slate-100 rounded-2xl transition-all"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="space-y-8">
                        {/* Model Selection */}
                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-1">
                                Chọn Model AI ưu tiên
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {MODELS.map((m) => (
                                    <button
                                        key={m.id}
                                        onClick={() => setSelectedModel(m.id)}
                                        className={`p-4 rounded-3xl border-2 text-left transition-all relative overflow-hidden group ${selectedModel === m.id
                                                ? 'border-indigo-600 bg-indigo-50/50 ring-4 ring-indigo-50'
                                                : 'border-slate-100 hover:border-slate-200'
                                            }`}
                                    >
                                        <div className="relative z-10">
                                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${selectedModel === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                                                }`}>
                                                {m.badge}
                                            </span>
                                            <p className={`font-black text-sm mt-2 ${selectedModel === m.id ? 'text-indigo-900' : 'text-slate-700'}`}>
                                                {m.label}
                                            </p>
                                            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-tight">{m.desc}</p>
                                        </div>
                                        {selectedModel === m.id && (
                                            <div className="absolute top-2 right-2 text-indigo-600">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* API Key Input */}
                        <div>
                            <div className="flex items-center justify-between mb-2 ml-1">
                                <label htmlFor="api-key" className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                                    Google Gemini API Key
                                </label>
                                <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-indigo-600 hover:underline">
                                    Lấy key tại đây ↗
                                </a>
                            </div>
                            <input
                                id="api-key"
                                type="password"
                                placeholder="Dán key của bạn (AIza...)"
                                value={key}
                                onChange={(e) => {
                                    setKey(e.target.value);
                                    setError('');
                                }}
                                className={`w-full px-5 py-4 rounded-3xl border-2 transition-all outline-none font-medium ${error
                                        ? 'border-red-200 bg-red-50 focus:border-red-500'
                                        : 'border-slate-50 focus:border-indigo-600 focus:bg-white bg-slate-50'
                                    }`}
                            />
                            {error && <p className="mt-2 text-xs text-red-600 font-bold ml-1">{error}</p>}
                        </div>

                        <div className="pt-4">
                            <button
                                onClick={handleSave}
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-5 rounded-[2rem] transition-all shadow-2xl shadow-slate-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
                            >
                                Lưu và Cập nhật AI
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </button>
                            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-6">
                                🔒 Key được lưu cục bộ trên trình duyệt
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApiKeyModal;
