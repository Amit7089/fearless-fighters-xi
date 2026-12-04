import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Pages
import Home from "./pages/Home";
import Players from "./pages/Players";
import PlayerDetails from "./pages/PlayerDetails";
import ComingSoon from "./pages/ComingSoon";
import Matches from "./pages/Matches";
import LiveScore from "./pages/LiveScore";
import PublicTournaments from "./pages/PublicTournaments";
import TeamRegistration from "./pages/TeamRegistration";
import MatchResult from "./pages/MatchResult";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import PlayerManagement from "./pages/PlayerManagement";
import PlayingXI from "./pages/PlayingXI";
import TournamentManagement from "./pages/TournamentManagement";
import MatchFixtures from "./pages/MatchFixtures";

// Website Layout
function WebsiteLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar />

      <main>{children}</main>

      <Footer />
    </div>
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* HOME PAGE */}
        <Route
          path="/"
          element={
            <WebsiteLayout>
              <Home />
            </WebsiteLayout>
          }
        />

        {/* PLAYERS PAGE */}
        <Route
          path="/players"
          element={
            <WebsiteLayout>
              <Players />
            </WebsiteLayout>
          }
        />

        {/* INDIVIDUAL PLAYER PROFILE */}
        <Route
          path="/players/:id"
          element={
            <WebsiteLayout>
              <PlayerDetails />
            </WebsiteLayout>
          }
        />

        {/* MATCHES PAGE */}
        <Route
          path="/matches"
          element={
            <WebsiteLayout>
              <Matches />
            </WebsiteLayout>
          }
        />

        {/* LIVE SCORE PAGE */}
        <Route
          path="/live-score"
          element={
            <WebsiteLayout>
              <LiveScore />
            </WebsiteLayout>
          }
        />
        {/* MATCH RESULT PAGE */}
        <Route
          path="/match-result/:matchId"
          element={
            <WebsiteLayout>
              <MatchResult />
            </WebsiteLayout>
          }
        />

        {/* TOURNAMENTS PAGE */}
        <Route
          path="/tournaments"
          element={
            <WebsiteLayout>
              <PublicTournaments />
            </WebsiteLayout>
          }
        />

        {/* GALLERY PAGE */}
        <Route
          path="/gallery"
          element={
            <WebsiteLayout>
              <ComingSoon title="Gallery" subtitle="Our cricket memories." />
            </WebsiteLayout>
          }
        />

        {/* LOGIN PAGE */}
        <Route
          path="/login"
          element={
            <ComingSoon
              title="Player Login"
              subtitle="Player login page coming soon."
            />
          }
        />

        {/* REGISTER PAGE */}
        <Route
          path="/register"
          element={
            <ComingSoon
              title="Join Our Team"
              subtitle="Register to join our team."
            />
          }
        />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin"
          element={
            <WebsiteLayout>
              <AdminDashboard />
            </WebsiteLayout>
          }
        />

        {/* PLAYER MANAGEMENT */}
        <Route path="/admin/players" element={<PlayerManagement />} />

        {/* PLAYING XI SELECTION */}
        <Route
          path="/admin/playing-xi"
          element={
            <WebsiteLayout>
              <PlayingXI />
            </WebsiteLayout>
          }
        />
        <Route
          path="/admin/tournaments"
          element={
            <WebsiteLayout>
              <TournamentManagement />
            </WebsiteLayout>
          }
        />
        <Route
          path="/admin/matches"
          element={
            <WebsiteLayout>
              <MatchFixtures />
            </WebsiteLayout>
          }
        />
        {/* OPPONENT TEAM REGISTRATION */}
        <Route path="/team-register/:token" element={<TeamRegistration />} />

        {/* 404 PAGE */}
        <Route
          path="*"
          element={
            <WebsiteLayout>
              <ComingSoon
                title="404 - Page Not Found"
                subtitle="This page is not available."
              />
            </WebsiteLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
