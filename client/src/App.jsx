import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Setup from './pages/Setup.jsx';
import Interview from './pages/Interview.jsx';
import Results from './pages/Results.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/setup" element={<Setup />} />
      <Route path="/interview" element={<Interview />} />
      <Route path="/results" element={<Results />} />
    </Routes>
  );
}
