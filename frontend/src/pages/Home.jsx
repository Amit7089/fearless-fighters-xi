import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Users,
  Target,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  MapPin,
  Zap,
  Shield,
  Activity,
  RefreshCw,
  Clock3,
  ChevronRight,
  Star,
} from "lucide-react";
import { Link } from "react-router-dom";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const reveal = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

// ==========================================
// HELPERS
// ==========================================

function getPlayerPhoto(photo) {
  if (!photo) return "";

  if (
    photo.startsWith("http://") ||
    photo.startsWith("https://") ||
    photo.startsWith("data:")
  ) {
    return photo;
  }

  return `${API_BASE}/${photo.replace(/^\/+/, "")}`;
}

function getPlayerLabel(role = "") {
  const value = role.toLowerCase();

  if (value.includes("keeper")) return "WICKET KEEPER";
  if (value.includes("all")) return "ALL ROUNDER";
  if (value.includes("bowl")) return "BOWLER";
  if (value.includes("bat")) return "BATSMAN";

  return role.toUpperCase() || "PLAYER";
}

function formatMatchDate(date) {
  if (!date) return "DATE NOT AVAILABLE";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizeTeamName(name = "") {
  return String(name).trim().toLowerCase();
}

// Victory तभी count होगी जब दोनों innings पूरी हों
// और Fearless Fighters XI का score ज्यादा हो।
function isFearlessVictory(liveScore) {
  if (!liveScore || liveScore.status !== "Completed") {
    return false;
  }

  const innings = liveScore.innings || [];

  if (innings.length < 2) return false;

  const first = innings[0];
  const second = innings[1];

  if (!first?.isCompleted || !second?.isCompleted) {
    return false;
  }

  const firstScore = Number(first.score || 0);
  const secondScore = Number(second.score || 0);

  if (firstScore === secondScore) return false;

  const winner =
    secondScore > firstScore ? second.battingTeam : first.battingTeam;

  return normalizeTeamName(winner) === "fearless fighters xi";
}

// ==========================================
// SECTION HEADING
// ==========================================

function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  centered = false,
}) {
  return (
    <div className={`mb-11 ${centered ? "text-center" : ""}`}>
      <div
        className={`mb-4 flex items-center gap-3 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="h-[2px] w-8 bg-red-600" />
        <p className="text-[10px] font-black tracking-[4px] text-red-500 sm:text-xs">
          {eyebrow}
        </p>
        <span className="h-[2px] w-8 bg-red-600" />
      </div>

      <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
        {title} {highlight && <span className="text-red-500">{highlight}</span>}
      </h2>

      {description && (
        <p className="mt-4 text-sm leading-7 text-gray-400">{description}</p>
      )}
    </div>
  );
}

// ==========================================
// PLAYER CARD
// ==========================================

function PlayerMarqueeCard({ player }) {
  const photo = getPlayerPhoto(player.photo);
  const jersey = player.jersey || "--";

  return (
    <Link
      to={`/players/${player.id}`}
      className="player-marquee-card group block overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111319] transition duration-300 hover:-translate-y-2 hover:border-red-500/40 hover:shadow-[0_18px_45px_rgba(220,38,38,0.12)]"
    >
      <div className="relative flex h-60 items-center justify-center overflow-hidden bg-gradient-to-br from-[#29232a] to-[#0c0e13]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,.2),transparent_68%)]" />

        {photo ? (
          <img
            src={photo}
            alt={player.name}
            loading="lazy"
            className="relative z-10 h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <Users
            size={75}
            className="relative z-10 text-white/20 transition duration-500 group-hover:scale-110 group-hover:text-red-500/50"
          />
        )}

        <div className="absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-[#111319] to-transparent" />

        <span className="absolute bottom-0 right-4 z-10 text-8xl font-black leading-none text-white/[0.12]">
          {jersey}
        </span>

        <span className="absolute left-4 top-4 z-20 rounded-md border border-red-500/30 bg-red-600/90 px-3 py-1.5 text-[9px] font-black tracking-wider text-white shadow-lg">
          {getPlayerLabel(player.role)}
        </span>
      </div>

      <div className="relative flex items-center justify-between gap-3 px-5 py-5">
        <div className="min-w-0">
          <h3 className="truncate text-base font-black text-white transition group-hover:text-red-400">
            {player.name}
          </h3>

          <p className="mt-1.5 truncate text-xs text-gray-500">
            {player.role || "Team Player"}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
          <span className="text-xl font-black text-red-500">{jersey}</span>
        </div>
      </div>
    </Link>
  );
}

// ==========================================
// STAT CARD
// ==========================================

function StatCard({ item, index }) {
  const Icon = item.icon;

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111319] p-5 transition duration-300 hover:-translate-y-1 hover:border-red-500/30 sm:p-6"
    >
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-red-600/[0.06] blur-2xl transition group-hover:bg-red-600/[0.14]" />

      <div className="relative flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 transition duration-300 group-hover:bg-red-600 group-hover:text-white">
          <Icon size={23} />
        </div>

        <div className="min-w-0">
          <h3 className="text-3xl font-black tracking-tight text-white">
            {item.value}
          </h3>

          <p className="mt-1 text-[9px] font-black tracking-wider text-gray-500 sm:text-[10px]">
            {item.label}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ==========================================
// HOME PAGE
// ==========================================

export default function Home() {
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);

  const [stats, setStats] = useState([
    { label: "TOTAL PLAYERS", value: "00", icon: Users },
    { label: "MATCHES PLAYED", value: "00", icon: Target },
    { label: "TOTAL VICTORIES", value: "00", icon: Trophy },
    { label: "TOURNAMENTS", value: "--", icon: Activity },
  ]);

  const [playersLoading, setPlayersLoading] = useState(true);
  const [matchesLoading, setMatchesLoading] = useState(true);

  const [playersError, setPlayersError] = useState("");
  const [matchesError, setMatchesError] = useState("");

  // ========================================
  // FETCH HOMEPAGE DATA
  // ========================================

  const fetchHomeData = useCallback(async () => {
    setPlayersLoading(true);
    setMatchesLoading(true);

    setPlayersError("");
    setMatchesError("");

    const playersPromise = (async () => {
      const response = await fetch(`${API_BASE}/api/players`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Players load nahi ho paye.");
      }

      const playerList = Array.isArray(result.players) ? result.players : [];

      const activePlayers = playerList
        .filter((player) => player.isActive === true)
        .map((player) => ({
          ...player,
          id: String(player._id || ""),
          name: player.name || "Unknown Player",
          role: player.role || "Player",
          jersey: String(player.jersey ?? ""),
          photo: player.photo || "",
        }))
        .sort((a, b) => Number(a.jersey || 0) - Number(b.jersey || 0));

      setPlayers(activePlayers);

      return activePlayers;
    })();

    const matchesPromise = (async () => {
      const response = await fetch(`${API_BASE}/api/matches`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Matches load nahi ho paye.");
      }

      const matchList = Array.isArray(result.data) ? result.data : [];

      setMatches(matchList);

      return matchList;
    })();

    const [playersResult, matchesResult] = await Promise.allSettled([
      playersPromise,
      matchesPromise,
    ]);

    if (playersResult.status === "rejected") {
      console.error("Players API Error:", playersResult.reason);

      setPlayersError(
        playersResult.reason?.message || "Players load nahi ho paye.",
      );

      setPlayers([]);
    }

    if (matchesResult.status === "rejected") {
      console.error("Matches API Error:", matchesResult.reason);

      setMatchesError(
        matchesResult.reason?.message || "Matches load nahi ho paye.",
      );

      setMatches([]);
    }

    const playerList =
      playersResult.status === "fulfilled" ? playersResult.value : [];

    const matchList =
      matchesResult.status === "fulfilled" ? matchesResult.value : [];

    // ======================================
    // MATCH STATISTICS
    // ======================================

    const completedMatches = matchList.filter(
      (match) => String(match.status).toLowerCase() === "completed",
    );

    let victories = 0;

    const victoryResults = await Promise.allSettled(
      completedMatches.map(async (match) => {
        const response = await fetch(`${API_BASE}/api/live-score/${match._id}`);

        if (!response.ok) return false;

        const result = await response.json();

        if (!result.success || !result.data) {
          return false;
        }

        return isFearlessVictory(result.data);
      }),
    );

    victoryResults.forEach((result) => {
      if (result.status === "fulfilled" && result.value === true) {
        victories += 1;
      }
    });

    setStats([
      {
        label: "TOTAL PLAYERS",
        value: String(playerList.length).padStart(2, "0"),
        icon: Users,
      },
      {
        label: "MATCHES PLAYED",
        value: String(completedMatches.length).padStart(2, "0"),
        icon: Target,
      },
      {
        label: "TOTAL VICTORIES",
        value: String(victories).padStart(2, "0"),
        icon: Trophy,
      },
      {
        label: "TOURNAMENTS",
        value: "--",
        icon: Activity,
      },
    ]);

    setPlayersLoading(false);
    setMatchesLoading(false);
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  // Infinite marquee
  const marqueePlayers = players.length > 0 ? [...players, ...players] : [];

  // Upcoming matches
  const upcomingMatches = matches
    .filter((match) => String(match.status).toLowerCase() === "upcoming")
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();

      if (Number.isNaN(dateA) || Number.isNaN(dateB)) {
        return 0;
      }

      return dateA - dateB;
    });

  return (
    <main className="min-h-screen overflow-hidden bg-[#08090d] text-white">
      {/* ================================== */}
      {/* HERO SECTION */}
      {/* ================================== */}

      <section className="relative min-h-[650px] overflow-hidden border-b border-white/[0.08] lg:min-h-[690px]">
        <div className="hero-glow absolute inset-0" />

        <div className="absolute inset-0 bg-[linear-gradient(90deg,#08090d_0%,rgba(8,9,13,.94)_40%,rgba(8,9,13,.45)_100%)]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_45%,rgba(220,38,38,.12),transparent_35%)]" />

        <div className="absolute right-[-10%] top-10 h-[480px] w-[480px] rounded-full border border-red-500/[0.08]" />

        <div className="absolute right-[-5%] top-20 h-[370px] w-[370px] rounded-full border border-red-500/[0.09]" />

        <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-red-600/40 to-transparent" />

        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-20 lg:min-h-[690px] lg:grid-cols-2">
          {/* HERO CONTENT */}

          <motion.div
            initial="hidden"
            animate="visible"
            variants={reveal}
            className="relative z-10"
          >
            <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-red-500/25 bg-red-500/[0.08] px-4 py-2.5 shadow-[0_0_25px_rgba(220,38,38,0.06)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>

              <span className="text-[9px] font-black tracking-[3px] text-red-400 sm:text-[10px]">
                OFFICIAL CRICKET CLUB
              </span>
            </div>

            <h1 className="text-5xl font-black leading-[1.03] tracking-tight sm:text-7xl lg:text-[76px]">
              PLAY
              <span className="block text-red-500">FEARLESS.</span>
              FIGHT
              <span className="block">
                TILL THE END
                <span className="text-red-500">.</span>
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-8 text-gray-400 sm:text-base">
              एक टीम, एक सपना, एक जुनून।
              <br />
              Welcome to Fearless Fighters XI. We don't just play cricket, we
              live every moment of the game.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/players"
                className="group inline-flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-black text-white shadow-[0_10px_30px_rgba(220,38,38,0.2)] transition duration-300 hover:-translate-y-1 hover:bg-red-500 hover:shadow-[0_14px_35px_rgba(220,38,38,0.3)]"
              >
                Explore Our Team
                <ArrowUpRight
                  size={18}
                  className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>

              <Link
                to="/matches"
                className="group inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-7 py-4 text-sm font-bold text-white transition duration-300 hover:-translate-y-1 hover:border-red-500/40 hover:bg-red-500/[0.06]"
              >
                Match Center
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-4">
              <div className="h-px w-12 bg-red-500" />

              <p className="text-[9px] font-black tracking-[3px] text-gray-500 sm:text-[10px]">
                PLAY FEARLESS · STAY UNITED
              </p>
            </div>
          </motion.div>

          {/* CLUB EMBLEM */}

          <motion.div
            initial={{ opacity: 0, scale: 0.82, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="relative mx-auto flex w-full max-w-md items-center justify-center"
          >
            <div className="absolute h-[85%] w-[85%] rounded-full bg-red-600/[0.08] blur-[70px]" />

            <div className="emblem-ring relative flex h-72 w-72 items-center justify-center rounded-full border border-red-500/30 bg-gradient-to-br from-red-500/[0.13] via-[#17151b] to-black shadow-[0_0_100px_rgba(220,38,38,0.13)] sm:h-96 sm:w-96">
              <div className="absolute inset-3 rounded-full border border-white/[0.06]" />

              <div className="flex h-[80%] w-[80%] flex-col items-center justify-center rounded-full border border-yellow-500/20 bg-gradient-to-b from-[#17171b] to-[#090a0e] shadow-inner">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-yellow-500/20 bg-yellow-500/[0.06]">
                  <Trophy
                    size={43}
                    className="text-yellow-500"
                    strokeWidth={1.3}
                  />
                </div>

                <h2 className="text-5xl font-black tracking-tighter sm:text-6xl">
                  FF<span className="text-red-500">XI</span>
                </h2>

                <p className="mt-4 text-[9px] font-black tracking-[4px] text-gray-400">
                  FEARLESS FIGHTERS
                </p>

                <div className="mt-5 h-1 w-16 rounded-full bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.6)]" />
              </div>
            </div>

            <div className="absolute -bottom-4 right-0 rounded-xl border border-white/10 bg-[#17191e] px-5 py-3 shadow-xl sm:right-2">
              <p className="text-[9px] font-bold tracking-[3px] text-gray-500">
                OUR IDENTITY
              </p>

              <p className="mt-1 text-xs font-black text-white">
                ONE TEAM. ONE DREAM.
              </p>
            </div>

            <div className="absolute -left-2 top-10 hidden rounded-xl border border-red-500/20 bg-[#111319]/90 px-4 py-3 shadow-xl sm:block">
              <div className="flex items-center gap-2">
                <Star size={13} className="text-yellow-500" />
                <span className="text-[9px] font-black tracking-wider text-gray-300">
                  NEVER GIVE UP
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================== */}
      {/* STATS SECTION */}
      {/* ================================== */}

      <section className="relative border-b border-white/[0.08] bg-[#0d0f14]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-10 lg:grid-cols-4 lg:gap-5 lg:py-12">
          {stats.map((item, index) => (
            <StatCard key={item.label} item={item} index={index} />
          ))}
        </div>
      </section>

      {/* ================================== */}
      {/* ABOUT SECTION */}
      {/* ================================== */}

      <section className="relative mx-auto grid max-w-7xl gap-14 px-5 py-24 lg:grid-cols-2 lg:items-center">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="h-[2px] w-8 bg-red-600" />

            <p className="text-[10px] font-black tracking-[4px] text-red-500 sm:text-xs">
              ABOUT OUR CLUB
            </p>
          </div>

          <h2 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            MORE THAN A TEAM.
            <span className="block text-red-500">WE ARE FAMILY.</span>
          </h2>

          <p className="mt-7 max-w-xl text-sm leading-8 text-gray-400">
            Fearless Fighters XI सिर्फ एक टीम नहीं, एक परिवार है। हमारा लक्ष्य
            स्थानीय खिलाड़ियों को एक मंच देना और क्रिकेट के प्रति जुनून को आगे
            बढ़ाना है।
          </p>

          <p className="mt-4 max-w-xl text-sm leading-8 text-gray-400">
            We believe in discipline, teamwork, sportsmanship and never giving
            up. Every match is an opportunity to prove our spirit.
          </p>

          <Link
            to="/players"
            className="group mt-8 inline-flex items-center gap-3 rounded-lg border border-red-500/25 bg-red-500/[0.06] px-5 py-3 text-sm font-bold text-red-400 transition hover:bg-red-600 hover:text-white"
          >
            Discover Our Club
            <ArrowRight
              size={17}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          {[
            {
              icon: Shield,
              title: "TEAM SPIRIT",
              hindi: "एकता हमारी ताकत",
            },
            {
              icon: Zap,
              title: "PASSION",
              hindi: "जुनून हमारा हथियार",
            },
            {
              icon: Trophy,
              title: "VICTORY",
              hindi: "जीत हमारा लक्ष्य",
            },
            {
              icon: Target,
              title: "DISCIPLINE",
              hindi: "अनुशासन हमारी पहचान",
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -6 }}
                className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111319] p-6 transition duration-300 hover:border-red-500/40 ${
                  index % 2 === 1 ? "mt-8" : ""
                }`}
              >
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-red-600/[0.06] blur-2xl transition group-hover:bg-red-600/[0.16]" />

                <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
                  <Icon size={25} />
                </div>

                <h3 className="relative mt-7 text-sm font-black tracking-wide text-white">
                  {item.title}
                </h3>

                <p className="relative mt-2 text-xs text-gray-500">
                  {item.hindi}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ================================== */}
      {/* PLAYERS SECTION */}
      {/* ================================== */}

      <section className="overflow-hidden border-y border-white/[0.08] bg-[#0e1015] py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-[2px] w-8 bg-red-600" />

                <p className="text-[10px] font-black tracking-[4px] text-red-500 sm:text-xs">
                  THE SQUAD
                </p>
              </div>

              <h2 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
                OUR FIGHTERS
                <span className="text-red-500">.</span>
              </h2>

              <p className="mt-3 text-sm text-gray-500">
                Meet the players. जानिए हमारे खिलाड़ियों को।
              </p>
            </div>

            <Link
              to="/players"
              className="group inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-5 py-3 text-xs font-bold text-gray-300 transition hover:border-red-500/30 hover:text-red-400"
            >
              View Full Squad
              <ArrowUpRight
                size={16}
                className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>

        {playersLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={30}
                className="mx-auto animate-spin text-red-500"
              />

              <p className="mt-4 text-xs font-bold tracking-wider text-gray-500">
                LOADING OUR FIGHTERS...
              </p>
            </div>
          </div>
        ) : playersError ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-red-400">{playersError}</p>

            <button
              onClick={fetchHomeData}
              className="mt-5 rounded-xl bg-red-600 px-6 py-3 text-xs font-black text-white transition hover:bg-red-500"
            >
              RETRY
            </button>
          </div>
        ) : players.length > 0 ? (
          <div className="player-marquee">
            <div className="player-track">
              {marqueePlayers.map((player, index) => (
                <PlayerMarqueeCard
                  key={`${player.id}-${index}`}
                  player={player}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <Users size={40} className="mx-auto text-gray-600" />

            <p className="mt-4 text-sm text-gray-400">
              Players will appear here after they are added to the team.
            </p>
          </div>
        )}

        <p className="mt-9 text-center text-[9px] font-bold tracking-[3px] text-gray-600 sm:text-[10px]">
          OUR TEAM · OUR PRIDE · OUR FIGHT
        </p>
      </section>

      {/* ================================== */}
      {/* UPCOMING MATCHES */}
      {/* ================================== */}

      {/* ================================== */}
      {/* UPCOMING MATCHES */}
      {/* ================================== */}

      <section className="mx-auto max-w-7xl px-5 py-20">
        {/* SECTION HEADER */}
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-red-600" />
              <p className="text-[10px] font-black tracking-[4px] text-red-500">
                MATCH CENTER
              </p>
            </div>

            <h2 className="text-3xl font-black text-white sm:text-4xl">
              UPCOMING MATCHES
              <span className="text-red-500">.</span>
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              आने वाले मुकाबले और मैच शेड्यूल
            </p>
          </div>

          <Link
            to="/matches"
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-600 hover:text-white"
          >
            View All Matches
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* MATCH CONTENT */}
        {matchesLoading ? (
          <div className="flex min-h-40 items-center justify-center rounded-xl border border-white/10 bg-[#111319]">
            <RefreshCw className="animate-spin text-red-500" size={26} />
          </div>
        ) : matchesError ? (
          <div className="rounded-xl border border-red-500/20 bg-[#111319] p-8 text-center">
            <p className="text-sm text-red-400">{matchesError}</p>

            <button
              onClick={fetchHomeData}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-500"
            >
              RETRY
            </button>
          </div>
        ) : upcomingMatches.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcomingMatches.map((match, index) => (
              <motion.div
                key={match._id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#111319] transition duration-300 hover:-translate-y-1 hover:border-red-500/40 hover:shadow-[0_12px_30px_rgba(220,38,38,0.10)]"
              >
                {/* CARD TOP */}
                <div className="flex items-center justify-between border-b border-white/10 bg-[#19151a] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
                    <span className="text-[10px] font-black tracking-wider text-yellow-400">
                      UPCOMING
                    </span>
                  </div>

                  <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] font-bold text-gray-400">
                    {match.format || "CRICKET"}
                  </span>
                </div>

                {/* TEAMS */}
                <div className="px-4 py-5">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    {/* FEARLESS TEAM */}
                    <div className="text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-500/40 bg-gradient-to-br from-red-600 to-red-950 shadow-lg shadow-red-600/20">
                        <Trophy size={25} className="text-yellow-300" />
                      </div>

                      <h3 className="mt-3 text-xs font-black text-white">
                        FEARLESS
                      </h3>
                      <p className="mt-1 text-[9px] font-bold tracking-wider text-red-400">
                        FIGHTERS XI
                      </p>
                    </div>

                    {/* VS */}
                    <div className="flex flex-col items-center">
                      <span className="text-xl font-black italic text-gray-500">
                        VS
                      </span>
                      <div className="mt-1 h-[2px] w-8 rounded-full bg-red-600" />
                    </div>

                    {/* OPPONENT */}
                    <div className="text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-blue-400/30 bg-gradient-to-br from-blue-600 to-blue-950 shadow-lg shadow-blue-600/20">
                        <Shield size={25} className="text-blue-100" />
                      </div>

                      <h3 className="mt-3 truncate px-1 text-xs font-black text-white">
                        {match.opponent || "Opponent"}
                      </h3>
                      <p className="mt-1 text-[9px] font-bold tracking-wider text-blue-400">
                        OPPONENT
                      </p>
                    </div>
                  </div>
                </div>

                {/* MATCH DETAILS */}
                <div className="grid grid-cols-2 gap-3 border-t border-white/10 bg-[#0c0e13] px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-400">
                      <CalendarDays size={15} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-gray-500">
                        MATCH DATE
                      </p>
                      <p className="mt-1 truncate text-[11px] font-bold text-gray-200">
                        {formatMatchDate(match.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-400">
                      <Clock3 size={15} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-gray-500">TIME</p>
                      <p className="mt-1 truncate text-[11px] font-bold text-gray-200">
                        {match.time || "Not announced"}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center gap-2 border-t border-white/[0.06] pt-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                      <MapPin size={15} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-gray-500">
                        VENUE
                      </p>
                      <p className="mt-1 truncate text-[11px] font-bold text-gray-200">
                        {match.venue || "Venue not announced"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* CARD FOOTER */}
                <Link
                  to="/matches"
                  className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-[11px] font-bold text-gray-400 transition hover:bg-red-600/10 hover:text-red-400"
                >
                  View Match Schedule
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-1"
                  />
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-[#111319] px-5 py-12 text-center">
            <CalendarDays size={35} className="mx-auto text-gray-500" />

            <p className="mt-4 text-sm font-bold text-gray-300">
              No Upcoming Matches
            </p>

            <p className="mt-2 text-xs text-gray-500">
              नए मुकाबलों की जानकारी यहाँ दिखाई देगी।
            </p>
          </div>
        )}
      </section>

      {/* ================================== */}
      {/* CALL TO ACTION */}
      {/* ================================== */}

      <section className="px-5 pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-red-500/20 bg-gradient-to-br from-[#1b1115] via-[#151116] to-[#0d0e13] px-7 py-16 shadow-[0_20px_70px_rgba(0,0,0,0.25)] sm:px-14 sm:py-20">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-red-600/[0.14] blur-[90px]" />

          <div className="absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-red-600/[0.07] blur-[80px]" />

          <div className="absolute right-10 top-10 hidden opacity-[0.06] sm:block">
            <Trophy size={180} />
          </div>

          <div className="relative max-w-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-red-600" />

              <p className="text-[10px] font-black tracking-[4px] text-red-500 sm:text-xs">
                JOIN THE FAMILY
              </p>
            </div>

            <h2 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl">
              YOUR GAME.
              <span className="block text-red-500">YOUR MOMENT.</span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-8 text-gray-400">
              क्रिकेट खेलने का जुनून है? हमारे साथ जुड़िए। Become a part of
              Fearless Fighters XI and represent the spirit of fearless cricket.
            </p>

            <Link
              to="/join-our-team"
              className="group mt-8 inline-flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-black text-white shadow-[0_10px_30px_rgba(220,38,38,0.2)] transition duration-300 hover:-translate-y-1 hover:bg-red-500"
            >
              Join Our Team
              <ArrowUpRight
                size={18}
                className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================== */}
      {/* BOTTOM BRAND STRIP */}
      {/* ================================== */}

      <div className="border-t border-white/[0.07] bg-[#090a0e] px-5 py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <p className="text-[10px] font-black tracking-[2px] text-gray-600">
            FEARLESS FIGHTERS XI
          </p>

          <p className="text-[9px] font-bold tracking-[2px] text-gray-700">
            PLAY FEARLESS · STAY UNITED
          </p>
        </div>
      </div>
    </main>
  );
}
