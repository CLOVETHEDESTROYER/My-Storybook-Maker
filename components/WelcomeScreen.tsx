import React, { useState } from 'react';
import type { ChildInfo } from '../types';

interface WelcomeScreenProps {
  onGenerate: (info: ChildInfo) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGenerate }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [interests, setInterests] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && age && interests) {
      onGenerate({ name, age, interests });
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-amber-200">
      <h1 className="text-4xl lg:text-5xl font-bold text-amber-900 text-center mb-2" style={{ fontFamily: "'Paytone One', sans-serif" }}>
        My Storybook Maker
      </h1>
      <p className="text-center text-amber-700 mb-6">Let's create a magical story for your little one!</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-amber-800 mb-1">Child's First Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
            placeholder="e.g., Lily"
            required
          />
        </div>
        <div>
          <label htmlFor="age" className="block text-sm font-medium text-amber-800 mb-1">Age</label>
          <input
            id="age"
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
            placeholder="e.g., 5"
            required
          />
        </div>
        <div>
          <label htmlFor="interests" className="block text-sm font-medium text-amber-800 mb-1">What do they love?</label>
          <textarea
            id="interests"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
            placeholder="e.g., friendly dragons, magical forests, and space travel"
            rows={3}
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-amber-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-transform transform hover:scale-105"
        >
          Dream Up Story Ideas
        </button>
      </form>
    </div>
  );
};

export default WelcomeScreen;