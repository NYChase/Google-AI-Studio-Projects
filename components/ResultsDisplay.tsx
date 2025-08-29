import React from 'react';
import { RankedResult } from '../types';
import { GoldMedalIcon, SilverMedalIcon, BronzeMedalIcon, ThumbsUpIcon, ThumbsDownIcon } from './icons';

interface ResultsDisplayProps {
  results: RankedResult[];
  onReset: () => void;
  onEdit: () => void;
  onFeedback: (resultId: number, vote: 'up' | 'down') => void;
}

const getMedal = (rank: number) => {
  if (rank === 1) return <GoldMedalIcon className="w-8 h-8 text-yellow-400" />;
  if (rank === 2) return <SilverMedalIcon className="w-8 h-8 text-slate-400" />;
  if (rank === 3) return <BronzeMedalIcon className="w-8 h-8 text-orange-400" />;
  return <span className="text-xl font-bold text-slate-500">{rank}</span>;
};

const scoreColor = (score: number, scale: number = 10, invert: boolean = false) => {
    let percentage = (score / scale) * 100;
    if (invert) {
        percentage = 100 - percentage;
    }
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-red-600';
};

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, onReset, onEdit, onFeedback }) => {
  return (
    <div className="mt-12">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
            <h2 className="text-3xl font-bold text-slate-800">Analysis Results</h2>
             <div className="flex items-center gap-2">
                <button
                    onClick={onEdit}
                    className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75"
                >
                    Back to Edit
                </button>
                <button
                    onClick={onReset}
                    className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-opacity-75"
                >
                    Start New Analysis
                </button>
            </div>
        </div>
      <div className="space-y-4">
        {results.map(result => (
          <details key={result.id} className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden group">
            <summary className="p-4 cursor-pointer flex items-center space-x-4 list-none group-open:bg-slate-50 group-open:border-b group-open:border-slate-200 transition-colors">
              <div className="flex-shrink-0 w-10 text-center">{getMedal(result.rank)}</div>
              <div className="flex-grow">
                <p className="text-lg font-semibold text-slate-800">{result.title}</p>
                 {result.url && (
                    <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm text-blue-600 hover:underline truncate block max-w-xs"
                    >
                        {result.url}
                    </a>
                 )}
              </div>
              <div className="flex items-center space-x-4 text-center">
                 <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Time</p>
                    <p className="text-md font-bold text-slate-700 whitespace-nowrap">{result.estimatedTime}</p>
                 </div>
                 <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Achievability</p>
                    <p className={`text-xl font-bold ${scoreColor(result.predictedAchievability, 100)}`}>{result.predictedAchievability}%</p>
                 </div>
                 <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Enablement</p>
                    <p className={`text-xl font-bold ${scoreColor(result.predictedEnablement)}`}>{result.predictedEnablement}/10</p>
                 </div>
                 <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Mental Effort</p>
                    <p className={`text-xl font-bold ${scoreColor(result.cognitiveLoad, 10, true)}`}>{result.cognitiveLoad}/10</p>
                 </div>
                 <div className="pl-2">
                    <p className="text-xs text-slate-500 uppercase font-semibold">Your Rating</p>
                    <div className="flex items-center justify-center space-x-2 mt-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); onFeedback(result.id, 'up'); }}
                        className={`p-1 rounded-full transition-colors ${result.feedback === 'up' ? 'bg-green-100 text-green-600' : 'text-slate-400 hover:bg-slate-100 hover:text-green-600'}`}
                        aria-pressed={result.feedback === 'up'}
                        aria-label="Good ranking"
                      >
                        <ThumbsUpIcon className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onFeedback(result.id, 'down'); }}
                        className={`p-1 rounded-full transition-colors ${result.feedback === 'down' ? 'bg-red-100 text-red-600' : 'text-slate-400 hover:bg-slate-100 hover:text-red-600'}`}
                        aria-pressed={result.feedback === 'down'}
                        aria-label="Bad ranking"
                      >
                        <ThumbsDownIcon className="w-5 h-5" />
                      </button>
                    </div>
                 </div>
              </div>
              <div className="w-6 h-6 text-slate-400 transform transition-transform group-open:rotate-90">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </div>
            </summary>
            <div className="p-6 bg-slate-50 border-t border-slate-200">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                        <h4 className="text-md font-semibold text-slate-700 mb-2">Potential Sticking Points for Beginners:</h4>
                        <ul className="list-disc list-inside space-y-2 text-slate-600">
                            {result.stuckPoints.map((point, index) => (
                            <li key={index}><span className="font-mono bg-yellow-200 px-1 rounded text-sm mr-2">{`⚠️`}</span>{point}</li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-md font-semibold text-slate-700 mb-2">Common Errors to Avoid:</h4>
                        <ul className="list-disc list-inside space-y-2 text-slate-600">
                            {result.commonErrors.map((error, index) => (
                            <li key={index}><span className="font-mono bg-red-200 px-1 rounded text-sm mr-2">{`❌`}</span>{error}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
};

export default ResultsDisplay;