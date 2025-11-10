import React from 'react';
import type { StoryOption } from '../types';

interface StoryOptionsProps {
  options: StoryOption[];
  onSelect: (option: StoryOption) => void;
}

const StoryOptions: React.FC<StoryOptionsProps> = ({ options, onSelect }) => {
  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-amber-900 text-center mb-6" style={{ fontFamily: "'Paytone One', sans-serif" }}>
        Choose an Adventure!
      </h2>
      <div className="grid md:grid-cols-3 gap-6">
        {options.map((option, index) => (
          <div
            key={index}
            onClick={() => onSelect(option)}
            className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-amber-200 cursor-pointer hover:shadow-2xl hover:border-amber-400 hover:-translate-y-2 transition-all duration-300"
          >
            <h3 className="text-xl font-bold text-amber-800 mb-3">{option.title}</h3>
            <p className="text-amber-700">{option.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoryOptions;