import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LoadingScreen } from './components/common/LoadingScreen';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { EventProvider } from './context/EventContext';
import { ParticipantProvider } from './context/ParticipantContext';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminDashboardPage } from './pages/Admin/AdminDashboardPage';
import { AdminLayout } from './pages/Admin/AdminLayout';
import { AdminLoginPage } from './pages/Admin/AdminLoginPage';
import { AdminParticipantsPage } from './pages/Admin/AdminParticipantsPage';
import { AdminQuestionsPage } from './pages/Admin/AdminQuestionsPage';
import { AdminResultsPage } from './pages/Admin/AdminResultsPage';
import { AdminSettingsPage } from './pages/Admin/AdminSettingsPage';
import { EventDetailsPage } from './pages/EventDetails/EventDetailsPage';
import { HomePage } from './pages/Home/HomePage';
import { HowItWorksPage } from './pages/HowItWorks/HowItWorksPage';
import { InstructionsPage } from './pages/Instructions/InstructionsPage';
import { LeaderboardPage } from './pages/Leaderboard/LeaderboardPage';
import { RegistrationPage } from './pages/Registration/RegistrationPage';
import { ResultsPage } from './pages/Results/ResultsPage';
import { CongratulationsPage } from './pages/Results/CongratulationsPage';
import { SelectLanguagePage } from './pages/LanguageSelection/SelectLanguagePage';
import { HuntRedirectPage } from './pages/TreasureHunt/HuntRedirectPage';
import { Round1Page } from './pages/TreasureHunt/Round1Page';
import { Round2Page } from './pages/TreasureHunt/Round2Page';
import { Round3Page } from './pages/TreasureHunt/Round3Page';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <>
      {/* Sweeping Orange Energy Line on Route Navigation */}
      <div
        key={`sweep-${location.pathname}`}
        className="animate-energy-sweep pointer-events-none fixed left-0 right-0 top-0 z-[70] h-[2.5px] bg-gradient-to-r from-transparent via-[#FF8239] to-[#FFE3CE] shadow-[0_0_16px_#FF8239]"
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.34, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/event" element={<EventDetailsPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/register" element={<RegistrationPage />} />
              <Route path="/select-language" element={<SelectLanguagePage />} />
              <Route path="/instructions" element={<InstructionsPage />} />
              <Route path="/result" element={<ResultsPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
            </Route>

            {/* Competition Arena Routes */}
            <Route path="/hunt" element={<HuntRedirectPage />} />
            <Route path="/hunt/round-1" element={<Round1Page />} />
            <Route path="/hunt/round-2" element={<Round2Page />} />
            <Route path="/hunt/round-3" element={<Round3Page />} />
            <Route path="/hunt/congratulations" element={<CongratulationsPage />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="participants" element={<AdminParticipantsPage />} />
              <Route path="questions" element={<AdminQuestionsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="results" element={<AdminResultsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

export function App() {
  const [booted, setBooted] = useState(false);

  return (
    <BrowserRouter>
      <EventProvider>
        <ParticipantProvider>
          <AdminAuthProvider>
            {!booted && <LoadingScreen onDone={() => setBooted(true)} />}
            <AnimatedRoutes />
          </AdminAuthProvider>
        </ParticipantProvider>
      </EventProvider>
    </BrowserRouter>
  );
}

export default App;
