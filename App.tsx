import React, { useState } from 'react';
import Storyboard from './components/Storyboard';
import ChatBot from './components/ChatBot';
import ApiKeySelector from './components/ApiKeySelector';

const App: React.FC = () => {
  const [hasApiKey, setHasApiKey] = useState(false);

  if (!hasApiKey) {
    return <ApiKeySelector onKeySelected={() => setHasApiKey(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white relative">
        {/* Background gradient effects */}
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[120px]" />
        </div>

      <main className="relative z-10">
        <Storyboard />
      </main>

      <ChatBot />
    </div>
  );
};

export default App;