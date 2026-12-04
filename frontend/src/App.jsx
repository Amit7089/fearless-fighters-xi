import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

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
import AdminLogin from "./pages/AdminLogin";
import PublicLiveScore from "./pages/PublicLiveScore";
import PublicLiveScoreDetails from "./pages/PublicLiveScoreDetails";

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

        {/* PLAYER PROFILE */}
        <Route
          path="/players/:id"
          element={
            <WebsiteLayout>
              <PlayerDetails />
            </WebsiteLayout>
          }
        />

        {/* MATCHES */}
        <Route
          path="/matches"
          element={
            <WebsiteLayout>
              <Matches />
            </WebsiteLayout>
          }
        />

        {/* PUBLIC LIVE SCORE */}
        <Route
          path="/live-score"
          element={
            <WebsiteLayout>
              <PublicLiveScore />
            </WebsiteLayout>
          }
        />
        {/* PUBLIC LIVE SCORE DETAILS */}
        <Route
          path="/live-score/:matchId"
          element={
            <WebsiteLayout>
              <PublicLiveScoreDetails />
            </WebsiteLayout>
          }
        />

        {/* MATCH RESULT */}
        <Route
          path="/match-result/:matchId"
          element={
            <WebsiteLayout>
              <MatchResult />
            </WebsiteLayout>
          }
        />

        {/* TOURNAMENTS */}
        <Route
          path="/tournaments"
          element={
            <WebsiteLayout>
              <PublicTournaments />
            </WebsiteLayout>
          }
        />

        {/* GALLERY */}
        <Route
          path="/gallery"
          element={
            <WebsiteLayout>
              <ComingSoon title="Gallery" subtitle="Our cricket memories." />
            </WebsiteLayout>
          }
        />

        {/* PLAYER LOGIN */}
        <Route path="/login" element={<AdminLogin />} />

        {/* REGISTER */}
        <Route
          path="/register"
          element={
            <ComingSoon
              title="Join Our Team"
              subtitle="Register to join our team."
            />
          }
        />

        {/* ADMIN LOGIN */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* PROTECTED ADMIN ROUTES */}
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin"
            element={
              <WebsiteLayout>
                <AdminDashboard />
              </WebsiteLayout>
            }
          />

          <Route path="/admin/players" element={<PlayerManagement />} />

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

          {/* ADMIN SCORING CONTROL ROOM */}
          <Route
            path="/admin/live-scoring"
            element={
              <WebsiteLayout>
                <LiveScore />
              </WebsiteLayout>
            }
          />
        </Route>

        {/* OPPONENT TEAM REGISTRATION */}
        <Route path="/team-register/:token" element={<TeamRegistration />} />

        {/* 404 */}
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
