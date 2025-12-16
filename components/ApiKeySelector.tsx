import React, { useState, useEffect } from 'react';
import { Key, ExternalLink, Loader2 } from 'lucide-react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [loading, setLoading] = useState(true);

  const checkKey = async () => {
    try {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (hasKey) {
          onKeySelected();
        }
      }
    } catch (e) {
      console.error("Error checking API key:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      try {
        await window.aistudio.openSelectKey();
        // Assuming success if the promise resolves, but we check again just in case
        onKeySelected();
      } catch (e) {
        console.error("Failed to select key", e);
      }
    } else {
        alert("AI Studio API Key selection is not available in this environment.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white p-6">
      <div className="max-w-md w-full bg-gray-800 rounded-xl border border-gray-700 p-8 shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="bg-blue-500/20 p-4 rounded-full">
            <Key className="w-10 h-10 text-blue-400" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-center mb-2">Access Required</h1>
        <p className="text-gray-400 text-center mb-8">
          To use the advanced <b>Gemini 3 Pro</b> models for image generation and script analysis, you need to connect your Google Cloud project.
        </p>

        <button
          onClick={handleSelectKey}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 mb-6"
        >
          <Key className="w-5 h-5" />
          Select API Key
        </button>

        <div className="border-t border-gray-700 pt-6">
            <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-blue-400 transition-colors"
            >
                <ExternalLink className="w-4 h-4" />
                Read about Gemini API Billing
            </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeySelector;