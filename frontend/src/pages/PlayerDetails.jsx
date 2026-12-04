
import { useCallback, useEffect, useState } from "react";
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
  Swords,
  Award,
  Zap,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Flame,
  Crown,
  Star,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const TABS = [
  { name: "Overview", icon: Activity },
  { name: "Batting", icon: Target },
  { name: "Bowling", icon: Crosshair },
  { name: "Fielding", icon: Shield },
];

const normalizePlayer = (player) => ({
  ...player,
  id: String(player._id || player.id),
  name: player.name || "Unknown Player",
  role: player.role || "Player",
  jersey: player.jersey ?? "",
  position: player.position || "Not specified",
  battingStyle: player.battingStyle || "Not added",
  bowlingStyle: player.bowlingStyle || "Not added",
  photo: player.photo || "",
});

const getPhotoUrl = (photo) => {
  if (!photo) return "";

  if (
    photo.startsWith("http://") ||
    photo.startsWith("https://") ||
    photo.startsWith("data:")
  ) {
    return photo;
  }

  return `${API_BASE}/${photo.replace(/^\/+/, "")}`;
};

const formatNumber = (value, digits = 2) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return "—";

  return Number.isInteger(number) ? number : number.toFixed(digits);
};

const formatDate = (date) => {
  if (!date) return "Date not added";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ==========================================
// SECTION TITLE
// ==========================================

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[10px] font-black tracking-[3px] text-red-500">
          {eyebrow}
        </p>

        <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
          {title}
        </h2>

        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}

// ==========================================
// STAT CARD
// ==========================================

function MetricCard({
  label,
  value,
  icon: Icon,
  color = "red",
  subtext,
}) {
  const colors = {
    red: "text-red-400 bg-red-500/10 border-red-500/20",
    yellow: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    green: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    blue: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    purple: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25 }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12151d] p-5 transition hover:border-red-500/30 hover:shadow-[0_15px_40px_rgba(220,38,38,0.08)]"
    >
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-red-500/[0.04] blur-2xl transition group-hover:bg-red-500/[0.12]" />

      <div className="relative flex items-center justify-between gap-3">
        <span className="text-[10px] font-black tracking-[1.5px] text-gray-500">
          {label.toUpperCase()}
        </span>

        <div
          className={`rounded-xl border p-2 ${
            colors[color] || colors.red
          }`}
        >
          <Icon size={17} />
        </div>
      </div>

      <p className="relative mt-5 break-words text-3xl font-black tracking-tight text-white sm:text-4xl">
        {value ?? "—"}
      </p>

      {subtext && (
        <p className="mt-2 text-[10px] font-medium text-gray-500">
          {subtext}
        </p>
      )}

      <div className="mt-5 h-[2px] w-8 rounded-full bg-red-500/40 transition-all duration-500 group-hover:w-full group-hover:bg-red-500" />
    </motion.div>
  );
}

// ==========================================
// DETAIL ROW
// ==========================================

function DetailRow({ label, value }) {
  const displayValue =
    value !== null && value !== undefined && value !== ""
      ? value
      : "Not added";

  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] py-4 last:border-0">
      <span className="text-xs text-gray-500 sm:text-sm">
        {label}
      </span>

      <span className="max-w-[60%] text-right text-xs font-bold text-gray-200 sm:text-sm">
        {displayValue}
      </span>
    </div>
  );
}

// ==========================================
// EMPTY RECORD
// ==========================================

function EmptyRecord({
  title,
  description,
  icon: Icon = Activity,
}) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
        <Icon size={27} className="text-gray-500" />
      </div>

      <h3 className="mt-5 font-black text-gray-300">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-gray-500">
        {description}
      </p>
    </div>
  );
}

// ==========================================
// LOADING SCREEN
// ==========================================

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
        Fetching career statistics...
      </p>
    </div>
  );
}

// ==========================================
// ERROR SCREEN
// ==========================================

function ErrorScreen({ message, onRetry }) {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#08090d] px-5 text-center text-white">
      <AlertCircle size={58} className="text-red-500" />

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

// ==========================================
// NOT FOUND SCREEN
// ==========================================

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

// ==========================================
// RECENT MATCH CARD
// ==========================================

function MatchCard({ match, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="group rounded-2xl border border-white/[0.08] bg-[#12151d] p-5 transition hover:border-red-500/30"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-black tracking-[2px] text-gray-500">
            MATCH {index + 1}
          </p>

          <h3 className="mt-2 text-base font-black text-white">
            vs {match.opponent || "Opponent"}
          </h3>

          <p className="mt-1 text-[11px] text-gray-500">
            {formatDate(match.date)}
            {match.format ? ` • ${match.format}` : ""}
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-[9px] font-black tracking-wider ${
            match.status === "Completed"
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              : match.status === "Live"
                ? "border-red-500/20 bg-red-500/10 text-red-400"
                : "border-white/10 bg-white/[0.04] text-gray-400"
          }`}
        >
          {match.status || "Recorded"}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-white/[0.035] p-3">
          <p className="text-[9px] font-bold text-gray-500">
            BATTING
          </p>

          <p className="mt-1 text-xl font-black text-white">
            {match.runs ?? "—"}

            <span className="ml-1 text-[10px] font-medium text-gray-500">
              ({match.balls ?? 0} balls)
            </span>
          </p>
        </div>

        <div className="rounded-xl bg-white/[0.035] p-3">
          <p className="text-[9px] font-bold text-gray-500">
            WICKETS
          </p>

          <p className="mt-1 text-xl font-black text-white">
            {match.wickets ?? 0}
          </p>
        </div>

        <div className="rounded-xl bg-white/[0.035] p-3">
          <p className="text-[9px] font-bold text-gray-500">
            BOWLING RUNS
          </p>

          <p className="mt-1 text-xl font-black text-white">
            {match.bowlingRuns ?? 0}
          </p>
        </div>

        <div className="rounded-xl bg-white/[0.035] p-3">
          <p className="text-[9px] font-bold text-gray-500">
            BOWLING BALLS
          </p>

          <p className="mt-1 text-xl font-black text-white">
            {match.bowlingBalls ?? 0}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
        <span className="text-[10px] text-gray-500">
          {match.innings ?? 0} innings recorded
        </span>

        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-400">
          Match record <ChevronRight size={13} />
        </span>
      </div>
    </motion.div>
  );
}

// ==========================================
// MILESTONE RECORD CARD
// ==========================================

function MilestoneRecordCard({ record, type, index }) {
  const isBatting = type === "batting";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="rounded-xl border border-white/[0.07] bg-[#0c0e14] p-4 transition hover:border-red-500/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-gray-300">
          vs {record.opponent || "Opponent"}
        </p>

        <span className="text-[9px] text-gray-500">
          {formatDate(record.date)}
        </span>
      </div>

      <p className="mt-4 text-3xl font-black text-red-400">
        {isBatting
          ? `${record.runs} Runs`
          : `${record.wickets} Wickets`}
      </p>

      <p className="mt-2 text-[10px] leading-5 text-gray-500">
        {isBatting
          ? `${record.balls ?? 0} Balls • ${record.fours ?? 0} Fours • ${record.sixes ?? 0} Sixes`
          : `${record.runsConceded ?? 0} Runs Conceded • ${record.overs ?? "0.0"} Overs`}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
        <span className="text-[9px] font-bold text-gray-500">
          INNINGS {record.innings ?? "—"}
        </span>

        <span className="text-[9px] font-bold text-emerald-400">
          MILESTONE ACHIEVED
        </span>
      </div>
    </motion.div>
  );
}

// ==========================================
// CAREER MILESTONE SECTION
// ==========================================

function CareerMilestones({ milestones }) {
  const records = milestones?.records || {};

  const milestoneGroups = [
    {
      title: "Half Centuries",
      subtitle: "50 to 99 runs in an innings",
      value: milestones?.fifties ?? 0,
      records: records.fifties || [],
      type: "batting",
      icon: Target,
      color: "blue",
      accent: "text-blue-400",
    },
    {
      title: "Centuries",
      subtitle: "100 or more runs in an innings",
      value: milestones?.centuries ?? 0,
      records: records.centuries || [],
      type: "batting",
      icon: Crown,
      color: "yellow",
      accent: "text-yellow-400",
    },
    {
      title: "Five Wicket Hauls",
      subtitle: "5 or more wickets in an innings",
      value: milestones?.fiveWicketHauls ?? 0,
      records: records.fiveWicketHauls || [],
      type: "bowling",
      icon: Crosshair,
      color: "green",
      accent: "text-emerald-400",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-5 pb-14">
      <SectionTitle
        eyebrow="CAREER ACHIEVEMENTS"
        title="Career Milestones"
        description="Special performances achieved by this player in recorded matches."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {milestoneGroups.map((item) => (
          <MetricCard
            key={item.title}
            label={item.title}
            value={item.value}
            icon={item.icon}
            color={item.color}
            subtext={item.subtitle}
          />
        ))}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {milestoneGroups.map((group) => {
          const Icon = group.icon;

          return (
            <div
              key={group.title}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#12151d] p-5"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                  <Icon size={21} className={group.accent} />
                </div>

                <div>
                  <h3 className="text-sm font-black text-white">
                    {group.title}
                  </h3>

                  <p className="mt-1 text-[10px] text-gray-500">
                    {group.value} achieved
                  </p>
                </div>
              </div>

              {group.records.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {group.records.map((record, index) => (
                    <MilestoneRecordCard
                      key={`${record.matchId || "record"}-${index}`}
                      record={record}
                      type={group.type}
                      index={index}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center">
                  <Star
                    size={25}
                    className="mx-auto text-gray-600"
                  />

                  <p className="mt-3 text-xs font-bold text-gray-400">
                    No Milestone Yet
                  </p>

                  <p className="mt-1 text-[10px] text-gray-600">
                    Future match performances will appear here.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ==========================================
// MAIN PLAYER DETAILS PAGE
// ==========================================

export default function PlayerDetails() {
  const { id } = useParams();

  const [player, setPlayer] = useState(null);
  const [career, setCareer] = useState(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  // ========================================
  // FETCH PLAYER CAREER
  // ========================================

  const fetchPlayer = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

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
        throw new Error(
          result.message || "Unable to load player career."
        );
      }

      const playerData = result.player || result.data?.player;
      const careerData = result.career || result.data?.career;

      if (!playerData || !(playerData._id || playerData.id)) {
        setNotFound(true);
        setPlayer(null);
        setCareer(null);
        return;
      }

      setPlayer(normalizePlayer(playerData));
      setCareer(careerData || {});
    } catch (err) {
      console.error("Player Career API Error:", err);

      setError(
        err.message ||
          "Backend server se connection nahi ho pa raha hai."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPlayer();
    setActiveTab("Overview");
  }, [fetchPlayer]);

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

  // ========================================
  // CAREER DATA
  // ========================================

  const batting = career?.batting || {};
  const bowling = career?.bowling || {};
  const fielding = career?.fielding || {};
  const milestones = career?.milestones || {};

  const recentMatches = Array.isArray(career?.recentMatches)
    ? career.recentMatches
    : [];

  const achievements = Array.isArray(player.achievements)
    ? player.achievements
    : [];

  const matches = career?.matches ?? 0;
  const runs = batting.runs ?? 0;
  const wickets = bowling.wickets ?? 0;
  const average = batting.average;
  const innings = batting.innings ?? 0;

  const hasBattingData = innings > 0;
  const hasBowlingData = (bowling.innings ?? 0) > 0;
  const hasFieldingData = fielding.tracked === true;

  const battingStats = [
    ["Matches", matches],
    ["Innings", batting.innings ?? 0],
    ["Total Runs", batting.runs ?? 0],
    ["Highest Score", batting.highestScore ?? 0],
    ["Batting Average", formatNumber(batting.average)],
    ["Strike Rate", formatNumber(batting.strikeRate)],
    ["Balls Faced", batting.balls ?? 0],
    ["Fours", batting.fours ?? 0],
    ["Sixes", batting.sixes ?? 0],
    ["Not Outs", batting.notOuts ?? 0],
  ];

  const bowlingStats = [
    ["Innings", bowling.innings ?? 0],
    ["Overs", bowling.overs ?? "0.0"],
    ["Legal Balls", bowling.legalBalls ?? 0],
    ["Wickets", bowling.wickets ?? 0],
    ["Runs Conceded", bowling.runsConceded ?? 0],
    ["Economy Rate", formatNumber(bowling.economy)],
    ["Bowling Average", formatNumber(bowling.bowlingAverage)],
  ];

  const displayName = player.name || "Unknown Player";
  const nameParts = displayName.trim().split(/\s+/);
  const firstName = nameParts[0] || displayName;
  const remainingName = nameParts.slice(1).join(" ");

  const role = player.role || "Player";
  const position = player.position || "Not specified";
  const photoUrl = getPhotoUrl(player.photo);

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <main className="min-h-screen overflow-hidden bg-[#08090d] text-white">

      {/* ==================================
          PROFILE HERO
      ================================== */}

      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#10131b]">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-red-600/[0.10] blur-[120px]" />

        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-orange-600/[0.05] blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-7 sm:pb-20">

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

            {/* PLAYER INFORMATION */}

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

                {player.isActive && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-2.5 text-[10px] font-bold text-emerald-400">
                    <CheckCircle2 size={13} />
                    ACTIVE PLAYER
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
                {photoUrl ? (
                  <motion.img
                    src={photoUrl}
                    alt={displayName}
                    className="h-full w-full object-cover object-top"
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1 }}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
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

      {/* ==================================
          CAREER OVERVIEW
      ================================== */}

      <section className="mx-auto max-w-7xl px-5 py-14">
        <SectionTitle
          eyebrow="CAREER OVERVIEW"
          title="PLAYER PERFORMANCE"
          description="Real match statistics from the Fearless Fighters XI scoring system."
          action={
            <button
              onClick={fetchPlayer}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-gray-300 transition hover:border-red-500/30 hover:text-red-400"
            >
              <RefreshCw size={14} />
              Refresh Stats
            </button>
          }
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard
            label="Matches"
            value={matches}
            icon={CalendarDays}
            color="blue"
            subtext="Matches played"
          />

          <MetricCard
            label="Total Runs"
            value={runs}
            icon={Target}
            color="red"
            subtext="Career runs"
          />

          <MetricCard
            label="Wickets"
            value={wickets}
            icon={Trophy}
            color="yellow"
            subtext="Career wickets"
          />

          <MetricCard
            label="Batting Average"
            value={formatNumber(average)}
            icon={TrendingUp}
            color="green"
            subtext="Runs per dismissal"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["HIGHEST SCORE", batting.highestScore ?? 0],
            ["STRIKE RATE", formatNumber(batting.strikeRate)],
            ["FOURS", batting.fours ?? 0],
            ["SIXES", batting.sixes ?? 0],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-white/[0.08] bg-[#12151d] p-4"
            >
              <p className="text-[9px] font-black tracking-[1.5px] text-gray-500">
                {label}
              </p>

              <p className="mt-2 text-2xl font-black text-white">
                {value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================================
          CAREER MILESTONES
      ================================== */}

      <CareerMilestones milestones={milestones} />

      {/* ==================================
          PROFILE TABS
      ================================== */}

      <section className="mx-auto max-w-7xl px-5">
        <div className="rounded-t-2xl border border-white/[0.08] bg-[#10131b] px-3 pt-3">
          <div className="premium-scroll flex gap-2 overflow-x-auto">
            {TABS.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => setActiveTab(name)}
                className={`relative flex shrink-0 items-center gap-2 rounded-t-xl px-5 py-4 text-xs font-black transition ${
                  activeTab === name
                    ? "bg-[#08090d] text-red-400"
                    : "text-gray-500 hover:text-white"
                }`}
              >
                <Icon size={15} />
                {name}

                {activeTab === name && (
                  <motion.div
                    layoutId="profile-tab"
                    className="absolute bottom-0 left-3 right-3 h-[2px] bg-red-500"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-[350px] border-x border-white/[0.08] bg-[#0c0e14] px-4 py-9 sm:px-7">
          <AnimatePresence mode="wait">

            {/* OVERVIEW */}

            {activeTab === "Overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]"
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
                    <DetailRow
                      label="Player Status"
                      value={player.isActive ? "Active" : "Inactive"}
                    />
                  </div>

                  <div className="mt-5 rounded-2xl border border-red-500/15 bg-red-500/[0.04] p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                        <Swords size={20} />
                      </div>

                      <div>
                        <p className="text-xs font-black text-white">
                          PLAYER PROFILE
                        </p>

                        <p className="mt-1 text-[10px] text-gray-500">
                          Official Fearless Fighters XI squad member
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <SectionTitle
                    eyebrow="MATCH HISTORY"
                    title="Recent Matches"
                    description="Latest match-by-match batting and bowling performance."
                  />

                  {recentMatches.length > 0 ? (
                    <div className="space-y-4">
                      {recentMatches.map((match, index) => (
                        <MatchCard
                          key={match.matchId || index}
                          match={match}
                          index={index}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyRecord
                      title="No Match Records Yet"
                      description="Is player ke match records scoring system mein save hone par yahan show honge."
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
                  description="Player ke career ke actual batting records."
                />

                {hasBattingData ? (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {battingStats.map(([label, value], index) => (
                        <MetricCard
                          key={label}
                          label={label}
                          value={value}
                          icon={index === 0 ? CalendarDays : Target}
                          color={index % 2 === 0 ? "red" : "yellow"}
                        />
                      ))}
                    </div>

                    <div className="mt-8 grid gap-5 md:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-[#12151d] p-6">
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                            <Zap size={20} />
                          </div>

                          <div>
                            <h3 className="font-black">
                              Scoring Profile
                            </h3>

                            <p className="mt-1 text-[10px] text-gray-500">
                              Boundary contribution
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-white/[0.04] p-4">
                            <p className="text-[10px] text-gray-500">
                              FOURS
                            </p>

                            <p className="mt-2 text-3xl font-black text-white">
                              {batting.fours ?? 0}
                            </p>
                          </div>

                          <div className="rounded-xl bg-white/[0.04] p-4">
                            <p className="text-[10px] text-gray-500">
                              SIXES
                            </p>

                            <p className="mt-2 text-3xl font-black text-white">
                              {batting.sixes ?? 0}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-[#12151d] p-6">
                        <h3 className="font-black">
                          Batting Profile
                        </h3>

                        <div className="mt-3">
                          <DetailRow label="Batting Style" value={player.battingStyle} />
                          <DetailRow label="Preferred Position" value={position} />
                          <DetailRow label="Total Innings" value={batting.innings} />
                          <DetailRow label="Balls Faced" value={batting.balls} />
                          <DetailRow label="Not Outs" value={batting.notOuts} />
                          <DetailRow label="Dismissals" value={batting.dismissals} />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <EmptyRecord
                    title="Batting Records Not Added"
                    description="Is player ka batting record abhi available nahi hai. Match scoring hone par yahan career statistics dikhenge."
                    icon={Target}
                  />
                )}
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
                  description="Overs, wickets, economy and bowling figures."
                />

                {hasBowlingData ? (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {bowlingStats.map(([label, value]) => (
                        <MetricCard
                          key={label}
                          label={label}
                          value={value}
                          icon={Crosshair}
                          color="blue"
                        />
                      ))}
                    </div>

                    <div className="mt-8 rounded-2xl border border-white/10 bg-[#12151d] p-6">
                      <h3 className="font-black">
                        Bowling Profile
                      </h3>

                      <div className="mt-3">
                        <DetailRow label="Bowling Style" value={player.bowlingStyle} />
                        <DetailRow label="Total Innings" value={bowling.innings} />
                        <DetailRow label="Total Overs" value={bowling.overs} />
                        <DetailRow label="Legal Balls" value={bowling.legalBalls} />
                        <DetailRow label="Total Wickets" value={bowling.wickets} />
                        <DetailRow label="Runs Conceded" value={bowling.runsConceded} />
                        <DetailRow label="Economy Rate" value={formatNumber(bowling.economy)} />
                        <DetailRow label="Bowling Average" value={formatNumber(bowling.bowlingAverage)} />
                      </div>
                    </div>
                  </>
                ) : (
                  <EmptyRecord
                    title="Bowling Records Not Added"
                    description="Is player ne abhi bowling nahi ki hai ya bowling figures available nahi hain. Bowling hone par yahan stats show honge."
                    icon={Crosshair}
                  />
                )}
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
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      ["Catches", fielding.catches],
                      ["Run Outs", fielding.runOuts],
                      ["Stumpings", fielding.stumpings],
                    ].map(([label, value]) => (
                      <MetricCard
                        key={label}
                        label={label}
                        value={value ?? 0}
                        icon={Shield}
                        color="green"
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyRecord
                    title="Fielding Tracking Not Available"
                    description={
                      fielding.message ||
                      "Current scoring system fielder aur catcher ki identity save nahi karta. Isliye catches, run-outs aur stumpings ke verified career records abhi available nahi hain."
                    }
                    icon={Shield}
                  />
                )}

                <div className="mt-6 rounded-2xl border border-yellow-500/15 bg-yellow-500/[0.04] p-5">
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      size={19}
                      className="mt-0.5 shrink-0 text-yellow-400"
                    />

                    <div>
                      <h3 className="text-sm font-black text-yellow-300">
                        Fielding Data Note
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-gray-400">
                        Fielding statistics tabhi accurate dikhenge jab scoring
                        ke waqt fielder/catcher ka player record bhi save kiya
                        jayega. Abhi koi estimated ya fake number display nahi
                        kiya ja raha hai.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </section>

      {/* ==================================
          ACHIEVEMENTS
      ================================== */}

      <section className="mx-auto max-w-7xl px-5 py-14">
        <SectionTitle
          eyebrow="PLAYER HONOURS"
          title="Achievements & Awards"
          description="Tournament awards and player achievements."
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
                <Medal
                  className="text-yellow-500"
                  size={28}
                />

                <h3 className="mt-5 font-black text-white">
                  {achievement.title || achievement}
                </h3>

                {achievement.description && (
                  <p className="mt-2 text-xs leading-6 text-gray-500">
                    {achievement.description}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyRecord
            title="No Achievements Added"
            description="Man of the Match awards, tournament trophies aur player achievements ka record abhi add nahi hua hai."
            icon={Award}
          />
        )}
      </section>

      {/* ==================================
          TEAM FOOTER
      ================================== */}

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
