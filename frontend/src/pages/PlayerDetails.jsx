
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Trophy,
  Target,
  Activity,
  Shield,
  UserRound,
  CalendarDays,
  Medal,
  Crosshair,
  TrendingUp,
  RefreshCw,
  ChevronRight,
  Crown,
  Zap,
  Award,
  BarChart3,
  CircleDot,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const tabs = ["Overview", "Batting", "Bowling", "Fielding"];

const normalizePlayer = (player) => ({
  ...player,
  id: String(player._id || player.id),
  name: player.name || "",
  role: player.role || "Player",
  jersey: String(player.jersey ?? ""),
  position: player.position || "",
  battingStyle: player.battingStyle || "",
  bowlingStyle: player.bowlingStyle || "",
  photo: player.photo || "",
});

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  return value;
};

function SectionHeading({ eyebrow, title, description, right }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[3px] text-red-500">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-sm text-gray-500">{description}</p>
        )}
      </div>
      {right}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#08090d] text-white">
      <div className="relative">
        <div className="h-16 w-16 animate-spin rounded-full border-2 border-white/10 border-t-red-500" />
        <Shield
          size={24}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-red-500"
        />
      </div>
      <h2 className="mt-6 text-sm font-black tracking-[3px]">
        LOADING PLAYER PROFILE
      </h2>
      <p className="mt-2 text-xs text-gray-500">
        Fetching player information...
      </p>
    </div>
  );
}

function ErrorScreen({ message, onRetry }) {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#08090d] px-5 text-center text-white">
      <Shield size={55} className="text-red-500" />
      <h1 className="mt-6 text-3xl font-black">Unable to Load Profile</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
        {message}
      </p>
      <button
        onClick={onRetry}
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold transition hover:bg-red-500"
      >
        <RefreshCw size={16} />
        Try Again
      </button>
      <Link
        to="/players"
        className="mt-5 text-xs font-bold text-gray-400 hover:text-white"
      >
        Back to Squad
      </Link>
    </div>
  );
}

function NotFoundScreen() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#08090d] px-5 text-center text-white">
      <UserRound size={65} className="text-gray-600" />
      <h1 className="mt-6 text-3xl font-black">Player Not Found</h1>
      <p className="mt-3 text-sm text-gray-500">
        The requested player profile is not available.
      </p>
      <Link
        to="/players"
        className="mt-7 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold transition hover:bg-red-700"
      >
        Back to Squad
      </Link>
    </div>
  );
}

function StatLine({ label, value, highlight = false }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4 last:border-0">
      <span className="text-sm text-gray-400">{label}</span>
      <span
        className={`text-right text-sm font-bold ${
          highlight ? "text-red-400" : "text-white"
        }`}
      >
        {formatValue(value)}
      </span>
    </div>
  );
}

function PerformanceTable({ title, subtitle, icon: Icon, rows }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11141c]">
      <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-5 sm:px-7">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
          <Icon size={19} />
        </div>
        <div>
          <h3 className="font-black text-white">{title}</h3>
          <p className="mt-1 text-[11px] text-gray-500">{subtitle}</p>
        </div>
      </div>

      <div className="px-5 sm:px-7">
        {rows.map(([label, value, highlight], index) => (
          <StatLine
            key={`${label}-${index}`}
            label={label}
            value={value}
            highlight={highlight}
          />
        ))}
      </div>
    </div>
  );
}

function EmptyRecord({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-12 text-center">
      <Activity size={32} className="mx-auto text-gray-600" />
      <h3 className="mt-4 font-bold text-gray-300">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-gray-500">
        {description}
      </p>
    </div>
  );
}

function HighlightStat({ label, value, icon: Icon, primary = false }) {
  return (
    <div
      className={`relative min-w-0 px-4 py-5 sm:px-6 ${
        primary ? "bg-red-600" : "bg-white/[0.025]"
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon
          size={14}
          className={primary ? "text-white/70" : "text-red-400"}
        />
        <span
          className={`text-[9px] font-black uppercase tracking-[1.5px] ${
            primary ? "text-white/70" : "text-gray-500"
          }`}
        >
          {label}
        </span>
      </div>
      <p className="mt-3 truncate text-3xl font-black tracking-tight text-white sm:text-4xl">
        {formatValue(value)}
      </p>
    </div>
  );
}

export default function PlayerDetails() {
  const { id } = useParams();

  const [player, setPlayer] = useState(null);
  const [career, setCareer] = useState(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const fetchPlayer = async () => {
    try {
      setLoading(true);
      setError("");
      setNotFound(false);

      const response = await fetch(
        `${API_BASE}/api/players/${encodeURIComponent(id)}/career`
      );

      const result = await response.json();

      if (response.status === 404) {
        setNotFound(true);
        setPlayer(null);
        setCareer(null);
        return;
      }

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load player career.");
      }

      const playerData = result.player || result.data?.player;

      if (!playerData || (!playerData._id && !playerData.id)) {
        setNotFound(true);
        setPlayer(null);
        setCareer(null);
        return;
      }

      setPlayer(normalizePlayer(playerData));
      setCareer(result.career || result.data?.career || null);
    } catch (err) {
      console.error("Player Career API Error:", err);
      setError(
        err.message || "Backend server se connection nahi ho pa raha hai."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayer();
    setActiveTab("Overview");
  }, [id]);

  if (loading) return <LoadingScreen />;

  if (error) {
    return <ErrorScreen message={error} onRetry={fetchPlayer} />;
  }

  if (notFound || !player) return <NotFoundScreen />;

  const batting = career?.batting || {};
  const bowling = career?.bowling || {};
  const fielding = career?.fielding || {};

  const matches = career?.matches ?? 0;
  const innings = batting.innings ?? 0;
  const runs = batting.runs ?? 0;
  const average = batting.average;
  const strikeRate = batting.strikeRate;
  const highestScore = batting.highestScore ?? 0;
  const notOuts = batting.notOuts ?? 0;
  const dismissals = batting.dismissals ?? 0;

  const wickets = bowling.wickets ?? 0;
  const overs = bowling.overs ?? "0.0";
  const economy = bowling.economy;
  const bowlingAverage = bowling.bowlingAverage;
  const bestBowling = bowling.bestBowling ?? "—";

  const displayName = player.name || "Unknown Player";
  const nameParts = displayName.trim().split(/\s+/);
  const firstName = nameParts[0];
  const remainingName = nameParts.slice(1).join(" ");

  const role = player.role || "Player";
  const position = player.position || "Not specified";

  const hasBattingData = Number(innings) > 0;
  const hasBowlingData = Number(bowling.innings || 0) > 0;

  const hasFieldingData =
    Boolean(fielding.tracked) &&
    [fielding.catches, fielding.runOuts, fielding.stumpings].some(
      (value) => value !== null && value !== undefined
    );

  const recentMatches = career?.recentMatches || [];
  const achievements = player.achievements || [];

  const photoUrl = player.photo
    ? player.photo.startsWith("http") || player.photo.startsWith("data:")
      ? player.photo
      : `${API_BASE}/${player.photo.replace(/^\//, "")}`
    : "";

  const battingRows = [
    ["Matches Played", matches],
    ["Batting Innings", innings],
    ["Total Runs", runs, true],
    ["Highest Score", highestScore],
    ["Not Outs", notOuts],
    ["Dismissals", dismissals],
    ["Batting Average", average],
    ["Strike Rate", strikeRate],
    ["Balls Faced", batting.balls],
    ["Fours", batting.fours],
    ["Sixes", batting.sixes],
  ];

  const bowlingRows = [
    ["Matches Played", matches],
    ["Bowling Innings", bowling.innings],
    ["Overs", overs],
    ["Runs Conceded", bowling.runsConceded],
    ["Wickets", wickets, true],
    ["Bowling Average", bowlingAverage],
    ["Economy Rate", economy],
    ["Best Bowling", bestBowling],
    ["Legal Balls", bowling.legalBalls],
  ];

  const fieldingRows = [
    ["Catches", fielding.catches],
    ["Run Outs", fielding.runOuts],
    ["Stumpings", fielding.stumpings],
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#080a0f] text-white">
      {/* Background decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-48 top-20 h-[500px] w-[500px] rounded-full bg-red-600/[0.07] blur-[130px]" />
        <div className="absolute -left-48 top-[600px] h-[400px] w-[400px] rounded-full bg-orange-600/[0.035] blur-[120px]" />
      </div>

      {/* Player Hero */}
      <section className="relative border-b border-white/[0.07] bg-[#10131b]">
        <div className="absolute inset-0 opacity-[0.12]">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(135deg, transparent 49.5%, rgba(255,255,255,.08) 50%, transparent 50.5%)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-6 sm:pb-16">
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/players"
              className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-gray-400 transition hover:text-white"
            >
              <ArrowLeft size={16} />
              BACK TO SQUAD
            </Link>

            <span className="hidden text-[10px] font-black tracking-[3px] text-gray-600 sm:block">
              FEARLESS FIGHTERS XI / PLAYER PROFILE
            </span>
          </div>

          <div className="mt-10 grid items-center gap-9 lg:grid-cols-[1fr_390px]">
            <motion.div
              initial={{ opacity: 0, x: -25 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/[0.08] px-4 py-2">
                <Shield size={14} className="text-red-400" />
                <span className="text-[10px] font-black tracking-[2px] text-red-300">
                  OFFICIAL TEAM PLAYER
                </span>
              </div>

              <p className="mt-8 text-xs font-bold tracking-[4px] text-gray-500">
                THE FEARLESS ONE
              </p>

              <h1 className="mt-3 break-words text-5xl font-black uppercase leading-[0.95] tracking-tight sm:text-7xl xl:text-8xl">
                {firstName}
                {remainingName && (
                  <span className="mt-2 block text-red-500">
                    {remainingName}
                  </span>
                )}
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-red-600 px-4 py-2 text-xs font-black text-white">
                  {role}
                </span>
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-bold text-gray-300">
                  {position}
                </span>
                {player.badge && (
                  <span className="rounded-md border border-yellow-500/20 bg-yellow-500/[0.08] px-4 py-2 text-xs font-bold text-yellow-400">
                    <Crown size={12} className="mr-1 inline" />
                    {player.badge}
                  </span>
                )}
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-7">
                <div>
                  <p className="text-[9px] font-black tracking-[2px] text-gray-500">
                    JERSEY NUMBER
                  </p>
                  <p className="mt-1 text-4xl font-black text-white">
                    #{player.jersey || "—"}
                  </p>
                </div>

                <div className="h-12 w-px bg-white/10" />

                <div>
                  <p className="text-[9px] font-black tracking-[2px] text-gray-500">
                    TEAM
                  </p>
                  <p className="mt-2 text-sm font-black tracking-wide text-red-400">
                    FEARLESS FIGHTERS XI
                  </p>
                </div>
              </div>

              <div className="mt-9 flex items-center gap-2 text-[10px] font-bold tracking-[2px] text-gray-500">
                <CircleDot size={12} className="text-red-500" />
                PLAY FEARLESS. FIGHT TILL THE END.
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="relative mx-auto w-full max-w-[390px]"
            >
              <div className="absolute inset-6 rounded-full bg-red-600/20 blur-[90px]" />

              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#29232b] via-[#171923] to-[#090a0e] shadow-2xl shadow-black/40">
                {photoUrl ? (
                  <motion.img
                    src={photoUrl}
                    alt={displayName}
                    className="h-full w-full object-cover object-top"
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1 }}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center">
                    <UserRound
                      size={145}
                      strokeWidth={0.8}
                      className="text-white/10"
                    />
                    <p className="mt-4 text-[10px] font-black tracking-[4px] text-gray-600">
                      PLAYER IMAGE
                    </p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-transparent" />

                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-black tracking-[3px] text-red-400">
                      FEARLESS FIGHTERS
                    </p>
                    <p className="mt-1 text-6xl font-black">
                      {player.jersey || "XI"}
                    </p>
                  </div>
                  <Trophy size={35} className="text-white/70" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Career Highlights */}
      <section className="relative mx-auto max-w-7xl px-5 pt-12">
        <SectionHeading
          eyebrow="CAREER AT A GLANCE"
          title="Performance Highlights"
          description="A quick look at the player's career numbers."
        />

        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-white/[0.08] sm:grid-cols-4">
          <HighlightStat
            label="Matches"
            value={matches}
            icon={CalendarDays}
          />
          <HighlightStat
            label="Total Runs"
            value={runs}
            icon={Target}
            primary
          />
          <HighlightStat
            label="Wickets"
            value={wickets}
            icon={Trophy}
          />
          <HighlightStat
            label="Batting Average"
            value={average}
            icon={TrendingUp}
          />
        </div>
      </section>

      {/* Main Performance Area */}
      <section className="relative mx-auto max-w-7xl px-5 py-14">
        <div className="flex flex-col gap-5 border-b border-white/10 sm:flex-row sm:items-end sm:justify-between">
          <div className="pb-5">
            <p className="text-[10px] font-black tracking-[3px] text-red-500">
              PLAYER STATISTICS
            </p>
            <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">
              Career Performance
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Complete match records and individual performance.
            </p>
          </div>

          <div className="premium-scroll flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative shrink-0 px-5 py-4 text-xs font-black transition ${
                  activeTab === tab
                    ? "text-white"
                    : "text-gray-500 hover:text-white"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="player-tab"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-red-500"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-9">
          <AnimatePresence mode="wait">
            {activeTab === "Overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]"
              >
                <div>
                  <SectionHeading
                    eyebrow="PLAYER INFORMATION"
                    title="Cricket Profile"
                    description="Playing details and personal cricket information."
                  />

                  <div className="rounded-2xl border border-white/[0.08] bg-[#11141c] px-5 sm:px-7">
                    <StatLine label="Full Name" value={displayName} />
                    <StatLine label="Playing Role" value={role} />
                    <StatLine label="Playing Position" value={position} />
                    <StatLine label="Jersey Number" value={`#${player.jersey || "—"}`} />
                    <StatLine label="Batting Style" value={player.battingStyle} />
                    <StatLine label="Bowling Style" value={player.bowlingStyle} />
                    <StatLine label="Team" value="Fearless Fighters XI" />
                  </div>
                </div>

                <div>
                  <SectionHeading
                    eyebrow="LATEST APPEARANCES"
                    title="Recent Matches"
                    description="Latest match-by-match performance."
                    right={
                      <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-bold text-gray-400">
                        {recentMatches.length} RECORDS
                      </span>
                    }
                  />

                  {recentMatches.length > 0 ? (
                    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11141c]">
                      {recentMatches.map((match, index) => (
                        <motion.div
                          key={match._id || index}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.06 }}
                          className="border-b border-white/[0.07] p-5 last:border-0 sm:px-6"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-[9px] font-black tracking-[2px] text-gray-500">
                                MATCH {String(index + 1).padStart(2, "0")}
                              </p>
                              <h3 className="mt-1 text-base font-black text-white">
                                vs {match.opponent || "Opponent"}
                              </h3>
                            </div>
                            <span className="text-[10px] font-bold text-gray-500">
                              {match.date || "Date not added"}
                            </span>
                          </div>

                          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div>
                              <p className="text-[9px] font-bold text-gray-500">BATTING</p>
                              <p className="mt-1 text-sm font-black text-white">
                                {match.runs ?? 0}
                                <span className="ml-1 text-[10px] font-medium text-gray-500">
                                  ({match.balls ?? 0})
                                </span>
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-gray-500">BOWLING</p>
                              <p className="mt-1 text-sm font-black text-white">
                                {match.wickets ?? 0}/{match.bowlingRuns ?? 0}
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-gray-500">FORMAT</p>
                              <p className="mt-1 text-sm font-bold text-gray-300">
                                {match.format || "Match"}
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-gray-500">STATUS</p>
                              <p className="mt-1 text-sm font-bold text-red-400">
                                {match.status || "Recorded"}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <EmptyRecord
                      title="No Match Records Yet"
                      description="Is player ke LiveScore records me abhi koi match entry nahi mili."
                    />
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "Batting" && (
              <motion.div
                key="batting"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="grid gap-7 lg:grid-cols-[0.7fr_1.3fr]"
              >
                <div className="rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-600/15 to-[#11141c] p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-red-400">
                    <Target size={17} />
                    <span className="text-[10px] font-black tracking-[2px]">
                      BATTING SUMMARY
                    </span>
                  </div>

                  {hasBattingData ? (
                    <>
                      <p className="mt-7 text-6xl font-black tracking-tight text-white sm:text-7xl">
                        {runs}
                      </p>
                      <p className="mt-2 text-xs font-bold uppercase tracking-[2px] text-gray-400">
                        Total Career Runs
                      </p>

                      <div className="mt-8 grid grid-cols-2 gap-5 border-t border-white/10 pt-6">
                        <div>
                          <p className="text-[9px] font-bold tracking-[1px] text-gray-500">
                            AVERAGE
                          </p>
                          <p className="mt-2 text-2xl font-black text-white">
                            {formatValue(average)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold tracking-[1px] text-gray-500">
                            STRIKE RATE
                          </p>
                          <p className="mt-2 text-2xl font-black text-white">
                            {formatValue(strikeRate)}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-10">
                      <p className="text-2xl font-black text-white">No innings</p>
                      <p className="mt-2 text-sm text-gray-500">
                        Batting records have not been added yet.
                      </p>
                    </div>
                  )}
                </div>

                {hasBattingData ? (
                  <PerformanceTable
                    title="Batting Statistics"
                    subtitle="Detailed batting career figures"
                    icon={BarChart3}
                    rows={battingRows}
                  />
                ) : (
                  <EmptyRecord
                    title="Batting Records Not Added"
                    description="Batting innings, runs, highest score, average, strike rate, boundaries aur sixes ka actual record yahan show hoga."
                  />
                )}
              </motion.div>
            )}

            {activeTab === "Bowling" && (
              <motion.div
                key="bowling"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="grid gap-7 lg:grid-cols-[0.7fr_1.3fr]"
              >
                <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-600/15 to-[#11141c] p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-blue-400">
                    <Crosshair size={17} />
                    <span className="text-[10px] font-black tracking-[2px]">
                      BOWLING SUMMARY
                    </span>
                  </div>

                  {hasBowlingData ? (
                    <>
                      <p className="mt-7 text-6xl font-black tracking-tight text-white sm:text-7xl">
                        {wickets}
                      </p>
                      <p className="mt-2 text-xs font-bold uppercase tracking-[2px] text-gray-400">
                        Career Wickets
                      </p>

                      <div className="mt-8 grid grid-cols-2 gap-5 border-t border-white/10 pt-6">
                        <div>
                          <p className="text-[9px] font-bold tracking-[1px] text-gray-500">
                            ECONOMY
                          </p>
                          <p className="mt-2 text-2xl font-black text-white">
                            {formatValue(economy)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold tracking-[1px] text-gray-500">
                            OVERS
                          </p>
                          <p className="mt-2 text-2xl font-black text-white">
                            {formatValue(overs)}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-10">
                      <p className="text-2xl font-black text-white">No bowling</p>
                      <p className="mt-2 text-sm text-gray-500">
                        Bowling records have not been added yet.
                      </p>
                    </div>
                  )}
                </div>

                {hasBowlingData ? (
                  <PerformanceTable
                    title="Bowling Statistics"
                    subtitle="Detailed bowling career figures"
                    icon={Crosshair}
                    rows={bowlingRows}
                  />
                ) : (
                  <EmptyRecord
                    title="Bowling Records Not Added"
                    description="Overs, wickets, economy rate, bowling average aur best bowling figures ka actual record yahan show hoga."
                  />
                )}
              </motion.div>
            )}

            {activeTab === "Fielding" && (
              <motion.div
                key="fielding"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="grid gap-7 lg:grid-cols-[0.7fr_1.3fr]"
              >
                <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-600/15 to-[#11141c] p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Shield size={17} />
                    <span className="text-[10px] font-black tracking-[2px]">
                      FIELDING PROFILE
                    </span>
                  </div>
                  <p className="mt-7 text-3xl font-black text-white">
                    {hasFieldingData ? "TRACKED" : "NOT TRACKED"}
                  </p>
                  <p className="mt-2 text-xs text-gray-400">
                    Fielding performance records
                  </p>
                </div>

                {hasFieldingData ? (
                  <PerformanceTable
                    title="Fielding Statistics"
                    subtitle="Catches, run-outs and wicketkeeping records"
                    icon={Shield}
                    rows={fieldingRows}
                  />
                ) : (
                  <EmptyRecord
                    title="Fielding Records Not Added"
                    description="Catches, run-outs aur stumpings ka actual record yahan show hoga."
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Achievements */}
      <section className="relative mx-auto max-w-7xl px-5 pb-16">
        <SectionHeading
          eyebrow="PLAYER HONOURS"
          title="Achievements & Awards"
          description="Tournament awards, milestones and player achievements."
        />

        {achievements.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-yellow-500/15 bg-[#11141c]">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement._id || index}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-4 border-b border-white/[0.07] p-5 last:border-0 sm:px-7"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-400">
                  <Medal size={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-black text-white">
                    {achievement.title || achievement}
                  </h3>
                  {achievement.description && (
                    <p className="mt-1 text-xs text-gray-500">
                      {achievement.description}
                    </p>
                  )}
                </div>
                <Award size={19} className="shrink-0 text-yellow-500/60" />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyRecord
            title="No Achievements Added"
            description="Player ke Man of the Match awards, tournament trophies aur milestones yahan display honge."
          />
        )}
      </section>

      {/* Bottom Banner */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#10131b]">
        <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-red-600/10 blur-[100px]" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 px-5 py-12 text-center md:flex-row md:text-left">
          <div>
            <p className="text-[10px] font-black tracking-[3px] text-red-500">
              ONE TEAM. ONE DREAM.
            </p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">
              PLAY FEARLESS. FIGHT TILL THE END.
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Fearless Fighters XI — Our pride, our passion.
            </p>
          </div>

          <Link
            to="/players"
            className="inline-flex items-center gap-3 rounded-xl bg-red-600 px-6 py-4 text-xs font-black transition hover:-translate-y-1 hover:bg-red-700"
          >
            EXPLORE FULL SQUAD
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
