'use client'  
import { useState } from 'react'; 
import MenuNavList from './components/layout/MenuNavList';
import TimePage from './components/pages/TimePage';
import RandomPostPage from './components/pages/RandomPostPage';
import MessagePage from './components/pages/MessagePage';

function App() {
  const [activeService, setActiveService] = useState('time');

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <h1 className="text-center text-3xl font-bold mb-8 mt-2 text-gray-800">
        Backend Services Demo
      </h1>

      <MenuNavList activeService={activeService} onSelect={setActiveService} />

      {activeService === 'time' && <TimePage />}
      {activeService === 'random-post' && <RandomPostPage />}
      {activeService === 'message' && <MessagePage />}
    </div>
  );
}

export default App;