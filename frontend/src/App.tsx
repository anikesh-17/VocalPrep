import { BrowserRouter } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import PracticePage from './pages/PracticePage';
import MockTestIntroPage from './pages/MockTestIntroPage';
import MockTestPage from './pages/MockTestPage';
import MockTestResultsPage from './pages/MockTestResultsPage';
import ProgressPage from './pages/ProgressPage';
import SkillPlaceholderPage from './pages/SkillPlaceholderPage';
import ReadingTestPage from './pages/ReadingTestPage';
import ReadingResultsPage from './pages/ReadingResultsPage';
import ListeningTestPage from './pages/ListeningTestPage';
import ListeningResultsPage from './pages/ListeningResultsPage';
import SentenceBuildingTestPage from './pages/SentenceBuildingTestPage';
import SentenceBuildingResultsPage from './pages/SentenceBuildingResultsPage';
import SpeakingTestPage from './pages/SpeakingTestPage';
import SpeakingResultsPage from './pages/SpeakingResultsPage';

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/practice" element={<PracticePage />} />

          {/* ── Reading ────────────────────────────────────────────── */}
          <Route path="/practice/reading" element={<ReadingTestPage />} />
          <Route path="/practice/reading/results" element={<ReadingResultsPage />} />

          {/* ── Listening ─────────────────────────────────────────── */}
          <Route path="/practice/listening" element={<ListeningTestPage />} />
          <Route path="/practice/listening/results" element={<ListeningResultsPage />} />

          {/* ── Sentence Building ────────────────────────────────── */}
          <Route path="/practice/sentence-building" element={<SentenceBuildingTestPage />} />
          <Route path="/practice/sentence-building/results" element={<SentenceBuildingResultsPage />} />

          {/* ── Speaking ─────────────────────────────────────────── */}
          <Route path="/practice/speaking" element={<SpeakingTestPage />} />
          <Route path="/practice/speaking/results" element={<SpeakingResultsPage />} />

          {/* ── Future skill placeholders ─────────────────────────── */}
          <Route path="/practice/sentence-filling" element={<SkillPlaceholderPage />} />
          <Route path="/practice/dictation" element={<SkillPlaceholderPage />} />

          {/* ── Mock Test ───────────────────────────────────────── */}
          <Route path="/mock-test" element={<MockTestIntroPage />} />
          <Route path="/mock-test/test" element={<MockTestPage />} />
          <Route path="/mock-test/results" element={<MockTestResultsPage />} />

          <Route path="/progress" element={<ProgressPage />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
