import React, { useState, useCallback } from 'react';
import { Upload, Image as ImageIcon, Sparkles, Loader, AlertCircle, RefreshCw, Film } from 'lucide-react';
import { ImageSize, GeneratedScene } from '../types';
import { analyzeScript, generateSceneImage } from '../services/geminiService';

const Storyboard: React.FC = () => {
  const [scriptText, setScriptText] = useState('');
  const [selectedSize, setSelectedSize] = useState<ImageSize>(ImageSize.Size1K);
  const [scenes, setScenes] = useState<GeneratedScene[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setScriptText(text);
      };
      reader.readAsText(file);
    }
  };

  const handleGenerate = async () => {
    if (!scriptText.trim()) {
      setError("Please enter or upload a script.");
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setScenes([]);

    try {
      // Step 1: Parse Script
      const parsedScenes = await analyzeScript(scriptText);
      
      const initialScenes: GeneratedScene[] = parsedScenes.map(s => ({
        ...s,
        isLoading: true,
      }));
      setScenes(initialScenes);
      setIsAnalyzing(false);

      // Step 2: Generate Images one by one (to manage potential rate limits and show progress)
      // Note: In a production app, we might use a queue or parallel batches.
      for (let i = 0; i < initialScenes.length; i++) {
        try {
            const scene = initialScenes[i];
            const imageUrl = await generateSceneImage(scene.visualDescription, selectedSize);
            
            setScenes(prev => prev.map(s => 
                s.sceneId === scene.sceneId 
                ? { ...s, imageUrl, isLoading: false }
                : s
            ));
        } catch (imgError: any) {
            console.error(`Error generating image for scene ${i + 1}`, imgError);
             setScenes(prev => prev.map(s => 
                s.sceneId === initialScenes[i].sceneId 
                ? { ...s, isLoading: false, error: imgError.message || "Failed to generate" }
                : s
            ));
        }
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze script.");
      setIsAnalyzing(false);
    }
  };

  const regenerateImage = async (sceneId: number, description: string) => {
    setScenes(prev => prev.map(s => s.sceneId === sceneId ? { ...s, isLoading: true, error: undefined } : s));
    try {
        const imageUrl = await generateSceneImage(description, selectedSize);
        setScenes(prev => prev.map(s => s.sceneId === sceneId ? { ...s, imageUrl, isLoading: false } : s));
    } catch (err: any) {
        setScenes(prev => prev.map(s => s.sceneId === sceneId ? { ...s, isLoading: false, error: "Retry failed" } : s));
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 pb-32">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 mb-4">
          StoryBoard AI
        </h1>
        <p className="text-gray-400 text-lg">Turn your screenplay into a visual masterpiece with Gemini 3 Pro.</p>
      </div>

      {/* Input Section */}
      <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 mb-12 shadow-xl">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-400 mb-2">Script Content</label>
            <textarea
              className="w-full h-48 bg-gray-900 border border-gray-700 rounded-xl p-4 text-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
              placeholder="Paste your script here or upload a .txt file..."
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
            />
          </div>
          
          <div className="w-full md:w-72 flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Upload File</label>
              <div className="relative">
                <input
                  type="file"
                  accept=".txt"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="script-upload"
                />
                <label
                  htmlFor="script-upload"
                  className="flex items-center justify-center gap-2 w-full p-4 bg-gray-900 border border-gray-700 border-dashed rounded-xl cursor-pointer hover:border-blue-500 hover:bg-gray-800 transition-all text-gray-400 hover:text-white"
                >
                  <Upload className="w-5 h-5" />
                  <span className="text-sm">Choose .txt file</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Image Resolution</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(ImageSize).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                      selectedSize === size
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                        : 'bg-gray-900 text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isAnalyzing || !scriptText.trim()}
              className="mt-auto w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Storyboard
                </>
              )}
            </button>
          </div>
        </div>
        {error && (
            <div className="mt-4 p-4 bg-red-900/20 border border-red-800 rounded-lg flex items-center gap-2 text-red-200">
                <AlertCircle className="w-5 h-5" />
                {error}
            </div>
        )}
      </div>

      {/* Results Section */}
      {scenes.length > 0 && (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Film className="w-6 h-6 text-purple-400" />
                Generated Scenes
            </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {scenes.map((scene) => (
              <div key={scene.sceneId} className="group bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden hover:border-blue-500/50 transition-all shadow-xl">
                <div className="aspect-video bg-gray-900 relative">
                  {scene.isLoading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 gap-3">
                      <Loader className="w-8 h-8 animate-spin text-blue-500" />
                      <span className="text-sm font-medium animate-pulse">Rendering Scene {scene.sceneId}...</span>
                    </div>
                  ) : scene.error ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 gap-2 p-4 text-center">
                        <AlertCircle className="w-8 h-8" />
                        <span className="text-sm">{scene.error}</span>
                        <button 
                            onClick={() => regenerateImage(scene.sceneId, scene.visualDescription)}
                            className="mt-2 text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-full border border-gray-600 transition-colors flex items-center gap-1"
                        >
                            <RefreshCw className="w-3 h-3" /> Retry
                        </button>
                    </div>
                  ) : (
                    <>
                        <img
                        src={scene.imageUrl}
                        alt={`Scene ${scene.sceneId}`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                                onClick={() => regenerateImage(scene.sceneId, scene.visualDescription)}
                                className="bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm"
                                title="Regenerate"
                            >
                                <RefreshCw className="w-4 h-4" />
                            </button>
                        </div>
                    </>
                  )}
                  <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white border border-white/10">
                    Scene {scene.sceneId}
                  </div>
                </div>
                
                <div className="p-6">
                  <p className="text-gray-300 text-sm font-medium mb-3 leading-relaxed">
                    "{scene.caption}"
                  </p>
                  <div className="h-px bg-gray-700 my-3" />
                  <p className="text-gray-500 text-xs italic line-clamp-3 hover:line-clamp-none transition-all cursor-help" title={scene.visualDescription}>
                    Visual: {scene.visualDescription}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Storyboard;