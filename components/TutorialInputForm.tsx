import React from 'react';
import { Tutorial } from '../types';
import { PlusIcon, TrashIcon } from './icons';

interface TutorialInputFormProps {
  task: string;
  setTask: (task: string) => void;
  tutorials: Tutorial[];
  setTutorials: React.Dispatch<React.SetStateAction<Tutorial[]>>;
  onRank: () => void;
  isLoading: boolean;
  onLoadExample: () => void;
}

const TutorialInputForm: React.FC<TutorialInputFormProps> = ({ task, setTask, tutorials, setTutorials, onRank, isLoading, onLoadExample }) => {
  
  const handleAddTutorial = () => {
    setTutorials(prevTutorials => [
      ...prevTutorials, 
      { id: Date.now(), title: `Tutorial ${prevTutorials.length + 1}`, url: '', content: '' }
    ]);
  };

  const handleRemoveTutorial = (id: number) => {
    setTutorials(prevTutorials => prevTutorials.filter(t => t.id !== id));
  };

  const handleTutorialChange = <K extends keyof Tutorial,>(id: number, field: K, value: Tutorial[K]) => {
    setTutorials(prevTutorials => 
      prevTutorials.map(t => t.id === id ? { ...t, [field]: value } : t)
    );
  };

  const isRankable = task.trim() !== '' && tutorials.filter(t => t.url.trim() !== '' || t.content.trim() !== '').length >= 2;

  return (
    <div className="space-y-8">
      <div className="p-6 bg-white rounded-lg shadow-md border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">1. Define Your Goal</h2>
        <label htmlFor="task" className="block text-sm font-medium text-slate-700">What specific task are you trying to learn? Be super specific.</label>
        <input
          type="text"
          id="task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="e.g., How to tie a bowline knot"
          className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        />
      </div>

      <div className="p-6 bg-white rounded-lg shadow-md border border-slate-200">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
            <h2 className="text-2xl font-bold text-slate-800">2. Add Tutorials</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={onLoadExample}
                className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg shadow-sm hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                Load Example
              </button>
              <button
                  onClick={handleAddTutorial}
                  className="flex items-center px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isLoading}
              >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  Add Tutorial
              </button>
            </div>
        </div>
        <div className="p-3 mb-4 bg-blue-50 border-l-4 border-blue-400 text-blue-700">
            <p><strong>Heads up:</strong> Provide a URL for automatic analysis, or paste the text directly. At least two tutorials are needed to rank.</p>
        </div>
        <div className="space-y-6">
          {tutorials.map((tutorial) => (
            <div key={tutorial.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50 relative">
               <button
                onClick={() => handleRemoveTutorial(tutorial.id)}
                className="absolute top-3 right-3 p-1 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                disabled={isLoading}
                aria-label="Remove tutorial"
              >
                <TrashIcon className="w-5 h-5" />
              </button>
              <div className="flex flex-col space-y-3">
                <div>
                    <label htmlFor={`title-${tutorial.id}`} className="block text-sm font-medium text-slate-700">Material Title</label>
                    <input
                      type="text"
                      id={`title-${tutorial.id}`}
                      value={tutorial.title}
                      onChange={(e) => handleTutorialChange(tutorial.id, 'title', e.target.value)}
                      className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoading}
                    />
                </div>
                <div>
                    <label htmlFor={`url-${tutorial.id}`} className="block text-sm font-medium text-slate-700">URL (for automatic analysis)</label>
                    <input
                      type="url"
                      id={`url-${tutorial.id}`}
                      value={tutorial.url}
                      onChange={(e) => handleTutorialChange(tutorial.id, 'url', e.target.value)}
                      placeholder="e.g., https://www.my-blog.com/article"
                      className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoading}
                    />
                </div>

                <div>
                    <label htmlFor={`content-${tutorial.id}`} className="block text-sm font-medium text-slate-700">Instructional Material (or paste text here)</label>
                    <textarea
                      id={`content-${tutorial.id}`}
                      value={tutorial.content}
                      onChange={(e) => handleTutorialChange(tutorial.id, 'content', e.target.value)}
                      rows={8}
                      placeholder="The AI will fetch content from the URL if provided. You can also paste text directly here as an alternative."
                      className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoading}
                    />
                </div>
              </div>
            </div>
            ))}
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={onRank}
          disabled={!isRankable || isLoading}
          className="w-full md:w-1/2 px-8 py-4 text-xl font-bold text-white bg-green-600 rounded-lg shadow-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-300 disabled:bg-slate-400 disabled:cursor-not-allowed transform transition-transform duration-150 ease-in-out hover:scale-105"
        >
          {isLoading ? 'Analyzing...' : 'Rank Tutorials!'}
        </button>
      </div>
    </div>
  );
};

export default TutorialInputForm;