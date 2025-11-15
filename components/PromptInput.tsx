import React, { useState } from 'react';
import { PlayIcon, LoadingSpinnerIcon } from './icons';

interface PromptInputProps {
  isLoading: boolean;
  onBuild: (prompt: string) => void;
  isFigmaImport: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ isLoading, onBuild, isFigmaImport }) => {
  const [prompt, setPrompt] = useState('');

  const handleBuildClick = () => {
    if (!isLoading) {
      onBuild(prompt);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleBuildClick();
    }
  };

  return (
    <div className="relative w-full max-w-2xl mt-12">
      <div 
        className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-400 rounded-3xl blur-xl opacity-60 animate-pulse"
      ></div>
      <div className="relative bg-[#1F242F] border border-gray-700 rounded-2xl p-4 shadow-2xl">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isFigmaImport ? "Paste your Figma file URL here..." : "Let's build a dashboard to track KPIs for..."}
          className="w-full h-20 bg-transparent text-white placeholder-gray-500 focus:outline-none resize-none disabled:opacity-70"
          disabled={isLoading}
          aria-label="Website description prompt"
        />
        <div className="flex items-center justify-end mt-2">
          <button 
            onClick={handleBuildClick}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 w-[120px] bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <LoadingSpinnerIcon className="w-5 h-5" />
            ) : (
              <>
                Build now
                <PlayIcon className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};