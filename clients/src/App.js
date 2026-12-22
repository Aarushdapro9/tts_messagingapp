import Login from './pages/Login';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Regsiter from './pages/Regsiter';
import Home from './pages/Home';
import Start from './components/Start';
import Admin from './pages/Admin';
import PublicGames from './pages/PublicGames';
import Quest9 from './pages/Quest9';
import StudyPlatform from './pages/StudyPlatform';
import StudyLogin from './pages/StudyLogin';
import StudyRegister from './pages/StudyRegister';

function App() {
  return (
    <div className="bg-[#F8F4EA]">
      <Router>
        <Routes>
          <Route exact path="/login" element={<Login />} />
          <Route exact path="/register" element={<Regsiter />} />
          <Route exact path="/chats" element={<Home />} />
          <Route exact path="/admin" element={<Admin />} />
          <Route exact path="/games" element={<PublicGames />} />
          <Route exact path="/quest-9" element={<Quest9 />} />
          <Route exact path="/study" element={<StudyPlatform />} />
          <Route exact path="/study/login" element={<StudyLogin />} />
          <Route exact path="/study/register" element={<StudyRegister />} />
          <Route exact path="/study/pending" element={<StudyPlatform />} />
          <Route exact path="/study/setup" element={<StudyPlatform />} />
          <Route exact path="/study/dashboard" element={<StudyPlatform />} />
          <Route exact path="/study/timetable" element={<StudyPlatform />} />
          <Route exact path="/study/subjects" element={<StudyPlatform />} />
          <Route exact path="/study/analytics" element={<StudyPlatform />} />
          <Route exact path="/study/admin" element={<StudyPlatform />} />
          <Route exact path="/" element={<Start />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
