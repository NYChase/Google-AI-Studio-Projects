import React, { useState, useCallback } from 'react';
import { Tutorial, RankedResult } from './types';
import { analyzeTutorial, analyzeUrl } from './services/geminiService';
import { setFeedbackForIdentifier, getFeedbackForIdentifier, createIdentifier } from './services/feedbackService';
import TutorialInputForm from './components/TutorialInputForm';
import ResultsDisplay from './components/ResultsDisplay';
import Loader from './components/Loader';

const exampleData = {
  task: 'How to tie a bowline knot',
  tutorials: [
    {
      id: Date.now(),
      title: 'Clear Bowline Knot Instructions (URL)',
      url: 'https://www.animatedknots.com/bowline-knot',
      content: ''
    },
    {
      id: Date.now() + 1,
      title: 'Expert\'s Guide to the Bowline (Pasted Text)',
      url: '',
      content: `The bowline's structure involves creating a bight in the rope, then passing the working end through the bight, which is colloquially known as the rabbit hole. The end then goes around the standing part (the tree) and back through the bight. It is crucial that the end passes back down in the correct orientation to form the final collar. This knot is topologically related to the sheet bend. Mis-tying it can result in a slip knot, which is insecure. Ensure the nipping loop is properly formed before loading the main loop.`
    }
  ]
};

const App: React.FC = () => {
  const [task, setTask] = useState<string>('');
  const [tutorials, setTutorials] = useState<Tutorial[]>([
    { id: Date.now(), title: 'Tutorial 1', url: '', content: '' },
    { id: Date.now() + 1, title: 'Tutorial 2', url: '', content: '' },
  ]);
  const [results, setResults] = useState<RankedResult[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);


  const handleRankTutorials = useCallback(async () => {
    setError(null);

    if (!task.trim()) {
      setError("Please define your goal before ranking.");
      return;
    }
    
    const tutorialsToAnalyze = tutorials.filter(t => t.url.trim() !== '' || t.content.trim() !== '');

    if (tutorialsToAnalyze.length < 2) {
      setError("Please provide at least two tutorials to compare (either a URL or pasted text).");
      return;
    }

    setIsLoading(true);
    setResults(null);

    try {
      const analysisPromises = tutorialsToAnalyze.map(tutorial => {
        // Prioritize URL for analysis if it exists, otherwise use content.
        const analysisPromise = tutorial.url.trim()
          ? analyzeUrl(task, tutorial.url)
          : analyzeTutorial(task, tutorial.content);
        
        return analysisPromise.then(analysis => {
          const isGenericTitle = tutorial.title.trim() === '' || /^Tutorial \d+$/.test(tutorial.title.trim());
          const finalTitle = isGenericTitle ? analysis.suggestedTitle : tutorial.title;

          return {
            ...analysis,
            id: tutorial.id,
            title: finalTitle,
            url: tutorial.url,
          }
        });
      });
      
      const analyzedTutorials = await Promise.all(analysisPromises);
      
      const ranked = analyzedTutorials
        .map(t => {
          // Weights for each component of the score. Total should be 1.0.
          const weights = {
            achievability: 0.4,
            enablement: 0.25,
            clarity: 0.2, // Based on low cognitive load
            safety: 0.15, // Based on low error potential
          };

          // Normalize all scores to a 0-100 scale before applying weights
          const achievabilityScore = t.predictedAchievability; // Already 0-100
          const enablementScore = t.predictedEnablement * 10; // 1-10 scale to 10-100
          const clarityScore = (10 - t.cognitiveLoad) * 10; // 1-10 inverse scale to 10-100 (lower load is better)
          const safetyScore = (10 - t.errorPotential) * 10; // 1-10 inverse scale to 10-100 (lower potential is better)
          
          const overallScore = 
              (achievabilityScore * weights.achievability) +
              (enablementScore * weights.enablement) +
              (clarityScore * weights.clarity) +
              (safetyScore * weights.safety);
              
          return {
            ...t,
            overallScore: Math.round(overallScore),
          };
        })
        .sort((a, b) => b.overallScore - a.overallScore)
        .map((t, index) => ({
          ...t,
          rank: index + 1,
        }));
      
      const resultsWithFeedback = ranked.map(t => {
        const identifier = createIdentifier(t.url, t.title);
        return {
          ...t,
          feedback: getFeedbackForIdentifier(identifier),
        };
      });

      setResults(resultsWithFeedback);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [task, tutorials]);

  const handleReset = () => {
    setTask('');
    setTutorials([
        { id: Date.now(), title: 'Tutorial 1', url: '', content: '' },
        { id: Date.now() + 1, title: 'Tutorial 2', url: '', content: '' },
    ]);
    setResults(null);
    setError(null);
    setIsLoading(false);
  }

  const handleEdit = () => {
    setResults(null);
    setError(null);
  };

  const handleLoadExample = () => {
    setTask(exampleData.task);
    setTutorials(exampleData.tutorials.map(t => ({...t, id: Date.now() + Math.random()}))); // ensure unique ids
    setError(null);
    setResults(null);
  };

  const handleFeedback = useCallback((resultId: number, vote: 'up' | 'down') => {
    setResults(prevResults => {
      if (!prevResults) return null;

      return prevResults.map(r => {
        if (r.id === resultId) {
          const identifier = createIdentifier(r.url, r.title);
          setFeedbackForIdentifier(identifier, vote);
          
          const currentVote = r.feedback;
          const newVote = currentVote === vote ? null : vote;
          return { ...r, feedback: newVote };
        }
        return r;
      });
    });
  }, []);


  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                Tutorial <span className="text-blue-600">Ranker</span>
            </h1>
            <p className="mt-2 max-w-2xl mx-auto text-lg text-slate-600">
                Instantly find the most effective tutorial for any task. Let AI do the hard work for you.
            </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg" role="alert">
                <p className="font-bold">An error occurred:</p>
                <p>{error}</p>
            </div>
        )}
        
        {isLoading && <Loader message="AI is analyzing your tutorials..." />}
        
        {!isLoading && !results && (
            <TutorialInputForm 
                task={task}
                setTask={setTask}
                tutorials={tutorials}
                setTutorials={setTutorials}
                onRank={handleRankTutorials}
                isLoading={isLoading}
                onLoadExample={handleLoadExample}
            />
        )}
        
        {results && <ResultsDisplay results={results} onReset={handleReset} onEdit={handleEdit} onFeedback={handleFeedback} />}
      </main>

      <footer className="text-center py-6 text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} Tutorial Ranker. Powered by Gemini AI.</p>
      </footer>
    </div>
  );
};

export default App;