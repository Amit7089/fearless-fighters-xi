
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
  Award,
  Medal,
  Crosshair,
  TrendingUp,
  RefreshCw,
  Users,
  ChevronRight,
  BarChart3,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const emptyStats = {
  matches: null,
  innings: null,
  runs: null,
  highestScore: null,
  average: null,
  strikeRate: null,
  fours: null,
  sixes: null,
  wickets: null,
  overs: null,
  economy: null,
  bowlingAverage: null,
  bestBowling: null,
  catches: null,
  runOuts: null,
  stumpings: null,
};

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

function MetricCard({ label, value, icon: Icon, accent }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25 }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12151d] p-5 transition duration-300 hover:border-red-500/40 hover:shadow-[0_12px_35px_rgba(220,38,38,0.08)]"
    >
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-red-500/5 blur-2xl transition group-hover:bg-red-500/15" />

      <div className="relative flex items-center justify-between">
        <span className="text-[10px] font-bold tracking-[2px] text-gray-500">
          {label.toUpperCase()}
        </span>

        <Icon
          size={19}
          className={accent || "text-red-500"}
        />
      </div>

      <p className="relative mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
        {value ?? "—"}
      </p>

      <div className="mt-4 h-[2px] w-8 rounded-full bg-red-500/40 transition-all duration-500 group-hover:w-full group-hover:bg-red-500" />
    </motion.div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>

      <span className="text-right text-sm font-bold text-gray-200">
        {value !== null && value !== undefined && value !== ""
          ? value
          : "Not added"}
      </span>
    </div>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="mb-7">
      <p className="text-[10px] font-black tracking-[3px] text-red-500">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
        {title}
      </h2>

      {description && (
        <p className="mt-2 text-sm text-gray-500">
          {description}
        </p>
      )}
    </div>
  );
}

function EmptyRecord({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-12 text-center">
      <Activity
        size={32}
        className="mx-auto text-gray-600"
      />

      <h3 className="mt-4 font-bold text-gray-300">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-gray-500">
        {description}
      </p>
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
      <Shield size={60} className="text-red-500" />

      <h1 className="mt-6 text-3xl font-black">
        Unable to Load Profile
      </h1>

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

      <h1 className="mt-6 text-3xl font-black">
        Player Not Found
      </h1>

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

export default function PlayerDetails() {
  const { id } = useParams();

  const [player, setPlayer] = useState(null);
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
        `${API_BASE}/api/players/${encodeURIComponent(id)}`
      );

      const result = await response.json();

      if (response.status === 404) {
        setNotFound(true);
        setPlayer(null);
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load player profile."
        );
      }

      const playerData =
        result.player || result.data || result;

      if (!playerData || !playerData._id && !playerData.id) {
        setNotFound(true);
        setPlayer(null);
        return;
      }

      setPlayer(normalizePlayer(playerData));
    } catch (err) {
      console.error("Player Profile API Error:", err);
      setError(
        err.message ||
          "Backend server se connection nahi ho pa raha hai."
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
    return (
      <ErrorScreen
        message={error}
        onRetry={fetchPlayer}
      />
    );
  }

  if (notFound || !player) {
    return <NotFoundScreen />;
  }

  const stats = {
    ...emptyStats,
    ...(player.stats || {}),
  };

  const batting = player.batting || {};
  const bowling = player.bowling || {};
  const fielding = player.fielding || {};

  const displayName = player.name || "Unknown Player";
  const nameParts = displayName.trim().split(/\s+/);
  const firstName = nameParts[0];
  const remainingName = nameParts.slice(1).join(" ");

  const role = player.role || "Player";
  const position = player.position || "Not specified";

  const battingStats = [
    ["Matches", stats.matches],
    ["Innings", stats.innings],
    ["Total Runs", stats.runs],
    ["Highest Score", stats.highestScore],
    ["Batting Average", stats.average],
    ["Strike Rate", stats.strikeRate],
    ["Fours", stats.fours],
    ["Sixes", stats.sixes],
  ];

  const bowlingStats = [
    ["Matches", stats.matches],
    ["Overs", stats.overs],
    ["Wickets", stats.wickets],
    ["Economy Rate", stats.economy],
    ["Bowling Average", stats.bowlingAverage],
    ["Best Bowling", stats.bestBowling],
  ];

  const fieldingStats = [
    ["Catches", stats.catches],
    ["Run Outs", stats.runOuts],
    ["Stumpings", stats.stumpings],
  ];

  const hasBattingData = battingStats.some(
    ([, value]) => value !== null && value !== undefined && value !== ""
  );

  const hasBowlingData = bowlingStats.some(
    ([, value]) => value !== null && value !== undefined && value !== ""
  );

  const hasFieldingData = fieldingStats.some(
    ([, value]) => value !== null && value !== undefined && value !== ""
  );

  const recentMatches = player.recentMatches || [];
  const achievements = player.achievements || [];

  return (
    <main className="min-h-screen overflow-hidden bg-[#08090d] text-white">

      {/* ================= PROFILE HERO ================= */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#10131b]">

        <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-red-600/[0.09] blur-[120px]" />

        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-orange-600/[0.04] blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-7 sm:pb-20">

          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/players"
              className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-gray-400 transition hover:text-red-400"
            >
              <ArrowLeft size={16} />
              ALL PLAYERS
            </Link>

            <span className="text-[10px] font-bold tracking-[3px] text-gray-600">
              FF XI / PLAYER PROFILE
            </span>
          </div>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">

            {/* PLAYER DETAILS */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/[0.08] px-4 py-2">
                <Shield size={14} className="text-red-500" />

                <span className="text-[10px] font-black tracking-[2px] text-red-400">
                  FEARLESS FIGHTERS XI
                </span>
              </div>

              <p className="mt-9 text-xs font-black tracking-[4px] text-gray-500">
                OFFICIAL PLAYER PROFILE
              </p>

              <h1 className="mt-4 break-words text-5xl font-black uppercase leading-[0.98] tracking-tight sm:text-7xl xl:text-8xl">
                {firstName}

                {remainingName && (
                  <span className="mt-2 block text-red-500">
                    {remainingName}
                  </span>
                )}
              </h1>

              <div className="mt-7 flex flex-wrap gap-2">
                <span className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-black text-white">
                  {role}
                </span>

                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-gray-300">
                  {position}
                </span>

                {player.badge && (
                  <span className="rounded-lg border border-yellow-500/20 bg-yellow-500/[0.08] px-4 py-2.5 text-xs font-bold text-yellow-400">
                    {player.badge}
                  </span>
                )}
              </div>

              <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
                  <p className="text-[9px] font-black tracking-[2px] text-gray-500">
                    JERSEY NUMBER
                  </p>

                  <p className="mt-2 text-4xl font-black">
                    #{player.jersey || "—"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
                  <p className="text-[9px] font-black tracking-[2px] text-gray-500">
                    TEAM
                  </p>

                  <p className="mt-3 text-sm font-black text-red-400">
                    FEARLESS FIGHTERS XI
                  </p>
                </div>
              </div>
            </motion.div>

            {/* PLAYER IMAGE */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="relative mx-auto w-full max-w-[420px]"
            >
              <div className="absolute inset-5 rounded-full bg-red-600/20 blur-[90px]" />

              <motion.div
                whileHover={{ y: -6 }}
                className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#29232b] via-[#171923] to-[#090a0e] shadow-2xl shadow-red-950/20"
              >
                {player.photo ? (
                  <motion.img
                    src={player.photo}
                    alt={displayName}
                    className="h-full w-full object-cover object-top"
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1 }}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center">
                    <UserRound
                      size={150}
                      strokeWidth={0.8}
                      className="text-white/10"
                    />

                    <p className="mt-5 text-[10px] font-black tracking-[4px] text-gray-600">
                      PLAYER IMAGE
                    </p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-transparent" />

                <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-black tracking-[4px] text-red-400">
                      FEARLESS FIGHTERS
                    </p>

                    <p className="mt-1 text-5xl font-black">
                      {player.jersey || "XI"}
                    </p>
                  </div>

                  <Trophy size={38} className="text-white/60" />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= CAREER SUMMARY ================= */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <SectionTitle
          eyebrow="CAREER OVERVIEW"
          title="PLAYER PERFORMANCE"
          description="Official cricket statistics and career performance."
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard
            label="Matches"
            value={stats.matches}
            icon={CalendarDays}
          />

          <MetricCard
            label="Total Runs"
            value={stats.runs}
            icon={Target}
          />

          <MetricCard
            label="Wickets"
            value={stats.wickets}
            icon={Trophy}
          />

          <MetricCard
            label="Batting Average"
            value={stats.average}
            icon={TrendingUp}
          />
        </div>
      </section>

      {/* ================= PROFILE TABS ================= */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="premium-scroll flex gap-2 overflow-x-auto border-b border-white/10 pb-0">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative shrink-0 px-5 py-4 text-xs font-black transition ${
                activeTab === tab
                  ? "text-red-400"
                  : "text-gray-500 hover:text-white"
              }`}
            >
              {tab}

              {activeTab === tab && (
                <motion.div
                  layoutId="profile-tab"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-red-500"
                />
              )}
            </button>
          ))}
        </div>

        <div className="py-10">
          <AnimatePresence mode="wait">

            {/* OVERVIEW */}
            {activeTab === "Overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-7 lg:grid-cols-[1.1fr_0.9fr]"
              >
                <div>
                  <SectionTitle
                    eyebrow="PLAYER DETAILS"
                    title="Cricket Information"
                    description="Player role and playing profile."
                  />

                  <div className="rounded-2xl border border-white/10 bg-[#12151d] px-6 py-2">
                    <DetailRow label="Full Name" value={displayName} />
                    <DetailRow label="Playing Role" value={role} />
                    <DetailRow label="Playing Position" value={position} />
                    <DetailRow label="Jersey Number" value={player.jersey} />
                    <DetailRow label="Batting Style" value={player.battingStyle} />
                    <DetailRow label="Bowling Style" value={player.bowlingStyle} />
                    <DetailRow label="Team" value="Fearless Fighters XI" />
                  </div>
                </div>

                <div>
                  <SectionTitle
                    eyebrow="MATCH HISTORY"
                    title="Recent Matches"
                    description="Latest match-by-match performance."
                  />

                  {recentMatches.length > 0 ? (
                    <div className="space-y-3">
                      {recentMatches.map((match, index) => (
                        <motion.div
                          key={match._id || index}
                          initial={{ opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.08 }}
                          className="rounded-xl border border-white/10 bg-[#12151d] p-5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-black">
                              vs {match.opponent || "Opponent"}
                            </span>

                            <span className="text-[10px] font-bold text-gray-500">
                              {match.date || "Date not added"}
                            </span>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-5 text-xs text-gray-400">
                            <span>Runs: {match.runs ?? "—"}</span>
                            <span>Wickets: {match.wickets ?? "—"}</span>
                            <span>{match.result || "Result not added"}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <EmptyRecord
                      title="No Match Records Yet"
                      description="Player ke match-wise runs, wickets aur results yahan dikhaye jayenge jab match records add honge."
                    />
                  )}
                </div>
              </motion.div>
            )}

            {/* BATTING */}
            {activeTab === "Batting" && (
              <motion.div
                key="batting"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <SectionTitle
                  eyebrow="BATTING PERFORMANCE"
                  title="Batting Statistics"
                  description="Complete batting record and scoring performance."
                />

                {hasBattingData ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {battingStats.map(([label, value]) => (
                      <MetricCard
                        key={label}
                        label={label}
                        value={value}
                        icon={Target}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyRecord
                    title="Batting Records Not Added"
                    description="Batting innings, runs, highest score, average, strike rate, boundaries aur sixes ka actual record yahan show hoga."
                  />
                )}

                <div className="mt-8 rounded-2xl border border-white/10 bg-[#12151d] p-6">
                  <h3 className="font-black">Batting Profile</h3>

                  <div className="mt-3">
                    <DetailRow label="Batting Style" value={player.battingStyle} />
                    <DetailRow label="Preferred Position" value={position} />
                    <DetailRow label="Total Innings" value={stats.innings} />
                    <DetailRow label="Not Outs" value={batting.notOuts} />
                  </div>
                </div>
              </motion.div>
            )}

            {/* BOWLING */}
            {activeTab === "Bowling" && (
              <motion.div
                key="bowling"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <SectionTitle
                  eyebrow="BOWLING PERFORMANCE"
                  title="Bowling Statistics"
                  description="Wickets, economy, overs and bowling figures."
                />

                {hasBowlingData ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {bowlingStats.map(([label, value]) => (
                      <MetricCard
                        key={label}
                        label={label}
                        value={value}
                        icon={Crosshair}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyRecord
                    title="Bowling Records Not Added"
                    description="Overs, wickets, economy rate, bowling average aur best bowling figures ka actual record yahan show hoga."
                  />
                )}

                <div className="mt-8 rounded-2xl border border-white/10 bg-[#12151d] p-6">
                  <h3 className="font-black">Bowling Profile</h3>

                  <div className="mt-3">
                    <DetailRow label="Bowling Style" value={player.bowlingStyle} />
                    <DetailRow label="Total Overs" value={stats.overs} />
                    <DetailRow label="Total Wickets" value={stats.wickets} />
                    <DetailRow label="Best Bowling" value={stats.bestBowling} />
                    <DetailRow label="Bowling Average" value={stats.bowlingAverage} />
                    <DetailRow label="Economy Rate" value={stats.economy} />
                  </div>
                </div>
              </motion.div>
            )}

            {/* FIELDING */}
            {activeTab === "Fielding" && (
              <motion.div
                key="fielding"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <SectionTitle
                  eyebrow="FIELDING PERFORMANCE"
                  title="Fielding Statistics"
                  description="Catches, run-outs and wicketkeeping records."
                />

                {hasFieldingData ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {fieldingStats.map(([label, value]) => (
                      <MetricCard
                        key={label}
                        label={label}
                        value={value}
                        icon={Shield}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyRecord
                    title="Fielding Records Not Added"
                    description="Catches, run-outs aur stumpings ka actual record yahan show hoga."
                  />
                )}

                <div className="mt-8 rounded-2xl border border-white/10 bg-[#12151d] p-6">
                  <h3 className="font-black">Fielding Profile</h3>

                  <div className="mt-3">
                    <DetailRow label="Catches" value={stats.catches} />
                    <DetailRow label="Run Outs" value={stats.runOuts} />
                    <DetailRow label="Stumpings" value={stats.stumpings} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ================= ACHIEVEMENTS ================= */}
      <section className="mx-auto max-w-7xl px-5 pb-16">
        <SectionTitle
          eyebrow="PLAYER HONOURS"
          title="Achievements & Awards"
          description="Tournament awards, milestones and player achievements."
        />

        {achievements.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement._id || index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -5 }}
                className="rounded-2xl border border-yellow-500/15 bg-gradient-to-br from-[#1c1913] to-[#12151d] p-6"
              >
                <Medal className="text-yellow-500" size={28} />

                <h3 className="mt-5 font-black text-white">
                  {achievement.title || achievement}
                </h3>

                {achievement.description && (
                  <p className="mt-2 text-xs text-gray-500">
                    {achievement.description}
                  </p>
                )}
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

      {/* ================= TEAM BANNER ================= */}
      <section className="border-t border-white/10 bg-[#10131b]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 px-5 py-12 text-center md:flex-row md:text-left">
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
