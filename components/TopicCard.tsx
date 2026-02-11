
import React from 'react';
import { GrammarTopic } from '../types';

interface TopicCardProps {
  topic: GrammarTopic;
  isActive: boolean;
  onClick: () => void;
}

const TopicCard: React.FC<TopicCardProps> = ({ topic, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`text-left w-full p-4 rounded-xl transition-all duration-200 border-2 ${
        isActive
          ? 'bg-indigo-50 border-indigo-600 shadow-sm'
          : 'bg-white border-transparent hover:border-slate-200 hover:shadow-sm'
      }`}
    >
      <h3 className={`font-semibold text-sm ${isActive ? 'text-indigo-900' : 'text-slate-800'}`}>
        {topic.title}
      </h3>
      <p className={`text-xs mt-1 line-clamp-2 ${isActive ? 'text-indigo-700/80' : 'text-slate-500'}`}>
        {topic.description}
      </p>
    </button>
  );
};

export default TopicCard;
