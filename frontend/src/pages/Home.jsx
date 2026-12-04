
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
} from "lucide-react";
import { Link } from "react-router-dom";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const reveal = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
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

function getOvers(legalBalls = 0) {
  const balls = Number(legalBalls) || 0;
  return `${Math.floor(balls / 6)}.${balls % 6}`;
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
    secondScore > firstScore
      ? second.battingTeam
      : first.battingTeam;

  return normalizeTeamName(winner) ===
    "fearless fighters xi";
}

// ==========================================
// HEADING
// ==========================================

function Heading({ label, title, description }) {
  return (
    <div className="mb-10">
      <p className="mb-3 text-xs font-bold tracking-[4px] text-red-500">
        {label}
      </p>

      <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
        {title}
      </h2>

      <p className="mt-3 text-sm text-gray-400">
        {description}
      </p>
    </div>
  );
}

// ==========================================
// INFINITE PLAYER CAROUSEL CARD
// ==========================================

function PlayerMarqueeCard({ player }) {
  const photo = getPlayerPhoto(player.photo);
  const jersey = player.jersey || "--";

  return (
    <div className="player-marquee-card group">
      <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-t-2xl bg-gradient-to-br from-[#27232b] to-[#111319]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,.18),transparent_65%)]" />

        {photo ? (
          <img
            src={photo}
            alt={player.name}
            loading="lazy"
            className="relative z-10 h-full w-full object-cover object-top transition duration-500 group-hover:scale-110"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <Users
            size={75}
            className="relative z-10 text-white/20 transition duration-500 group-hover:scale-125 group-hover:text-red-500/50"
          />
        )}

        <span className="absolute bottom-1 right-4 z-10 text-7xl font-black text-white/[0.12]">
          {jersey}
        </span>

        <span className="absolute left-4 top-4 z-20 rounded-full border border-red-500/30 bg-red-500/80 px-3 py-1 text-[9px] font-bold tracking-widest text-white">
          {getPlayerLabel(player.role)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <h3 className="truncate font-black text-white">
            {player.name}
          </h3>

          <p className="mt-2 truncate text-xs text-gray-500">
            {player.role || "Team Player"}
          </p>
        </div>

        <span className="shrink-0 text-3xl font-black text-red-500">
          {jersey}
        </span>
      </div>
    </div>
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

    // Players API
    const playersPromise = (async () => {
      const response = await fetch(`${API_BASE}/api/players`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Players load nahi ho paye."
        );
      }

      const playerList = Array.isArray(result.players)
        ? result.players
        : [];

      // Homepage पर केवल active players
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
        .sort(
          (a, b) =>
            Number(a.jersey || 0) - Number(b.jersey || 0)
        );

      setPlayers(activePlayers);

      return activePlayers;
    })();

    // Matches API
    const matchesPromise = (async () => {
      const response = await fetch(`${API_BASE}/api/matches`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Matches load nahi ho paye."
        );
      }

      const matchList = Array.isArray(result.data)
        ? result.data
        : [];

      setMatches(matchList);

      return matchList;
    })();

    const [playersResult, matchesResult] =
      await Promise.allSettled([
        playersPromise,
        matchesPromise,
      ]);

    if (playersResult.status === "rejected") {
      console.error("Players API Error:", playersResult.reason);
      setPlayersError(
        playersResult.reason?.message ||
          "Players load nahi ho paye."
      );
      setPlayers([]);
    }

    if (matchesResult.status === "rejected") {
      console.error("Matches API Error:", matchesResult.reason);
      setMatchesError(
        matchesResult.reason?.message ||
          "Matches load nahi ho paye."
      );
      setMatches([]);
    }

    const playerList =
      playersResult.status === "fulfilled"
        ? playersResult.value
        : [];

    const matchList =
      matchesResult.status === "fulfilled"
        ? matchesResult.value
        : [];

    // ======================================
    // MATCH STATISTICS
    // ======================================

    const completedMatches = matchList.filter(
      (match) =>
        String(match.status).toLowerCase() === "completed"
    );

    let victories = 0;

    // Completed matches के LiveScore से actual result निकालें
    const victoryResults = await Promise.allSettled(
      completedMatches.map(async (match) => {
        const response = await fetch(
          `${API_BASE}/api/live-score/${match._id}`
        );

        if (!response.ok) return false;

        const result = await response.json();

        if (!result.success || !result.data) {
          return false;
        }

        return isFearlessVictory(result.data);
      })
    );

    victoryResults.forEach((result) => {
      if (
        result.status === "fulfilled" &&
        result.value === true
      ) {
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

  // Infinite marquee के लिए players duplicate
  const marqueePlayers =
    players.length > 0 ? [...players, ...players] : [];

  // Upcoming matches
  const upcomingMatches = matches
    .filter(
      (match) =>
        String(match.status).toLowerCase() === "upcoming"
    )
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();

      if (
        Number.isNaN(dateA) ||
        Number.isNaN(dateB)
      ) {
        return 0;
      }

      return dateA - dateB;
    });

  return (
    <div className="min-h-screen overflow-hidden bg-[#08090d] text-white">

      {/* HERO */}
      <section className="relative min-h-[650px] overflow-hidden border-b border-white/10">
        <div className="hero-glow absolute inset-0" />

        <div className="absolute inset-0 bg-[linear-gradient(90deg,#08090d_0%,rgba(8,9,13,.92)_42%,rgba(8,9,13,.2)_100%)]" />

        <div className="absolute right-[-10%] top-10 h-[450px] w-[450px] rounded-full border border-red-500/10" />

        <div className="absolute right-[-5%] top-20 h-[350px] w-[350px] rounded-full border border-red-500/10" />

        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={reveal}
          >
            <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />

              <span className="text-[10px] font-bold tracking-[3px] text-red-400">
                OFFICIAL CRICKET CLUB
              </span>
            </div>

            <h1 className="text-5xl font-black leading-[1.05] tracking-tight sm:text-7xl">
              PLAY
              <span className="block text-red-500">
                FEARLESS.
              </span>
              FIGHT
              <span className="block">
                TILL THE END
                <span className="text-red-500">.</span>
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-8 text-gray-400 sm:text-base">
              एक टीम, एक सपना, एक जुनून।

              <br />

              Welcome to Fearless Fighters XI. We don't just play
              cricket, we live every moment of the game.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/players"
                className="group flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-bold shadow-lg shadow-red-600/20 transition duration-300 hover:-translate-y-1 hover:bg-red-500"
              >
                Explore Our Team

                <ArrowUpRight
                  size={18}
                  className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>

              <Link
                to="/matches"
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-7 py-4 text-sm font-bold transition hover:border-red-500/50 hover:bg-white/10"
              >
                Match Center <ArrowRight size={17} />
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-4">
              <div className="h-px w-12 bg-red-500" />

              <p className="text-[10px] font-bold tracking-[3px] text-gray-500">
                PLAY FEARLESS · STAY UNITED
              </p>
            </div>
          </motion.div>

          {/* CLUB EMBLEM */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1 }}
            className="relative mx-auto flex w-full max-w-md items-center justify-center"
          >
            <div className="emblem-ring flex h-72 w-72 items-center justify-center rounded-full border border-red-500/30 bg-gradient-to-br from-red-500/10 via-[#17151b] to-black shadow-[0_0_100px_rgba(220,38,38,0.12)] sm:h-96 sm:w-96">
              <div className="flex h-[80%] w-[80%] flex-col items-center justify-center rounded-full border border-yellow-500/20 bg-[#101116]">
                <Trophy
                  size={70}
                  className="mb-5 text-yellow-500"
                  strokeWidth={1.2}
                />

                <h2 className="text-5xl font-black tracking-tighter sm:text-6xl">
                  FF<span className="text-red-500">XI</span>
                </h2>

                <p className="mt-4 text-[9px] font-bold tracking-[4px] text-gray-400">
                  FEARLESS FIGHTERS
                </p>

                <div className="mt-5 h-1 w-16 rounded-full bg-red-600" />
              </div>
            </div>

            <div className="absolute -bottom-4 right-2 rounded-xl border border-white/10 bg-[#17191e] px-5 py-3 shadow-xl">
              <p className="text-[9px] tracking-[3px] text-gray-500">
                OUR IDENTITY
              </p>

              <p className="mt-1 text-xs font-black text-white">
                ONE TEAM. ONE DREAM.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-white/10 bg-[#0e1016]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-7 px-5 py-12 lg:grid-cols-4">
          {stats.map((item, i) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group flex items-center gap-4"
              >
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
                  <Icon size={23} />
                </div>

                <div>
                  <h3 className="text-3xl font-black">
                    {item.value}
                  </h3>

                  <p className="mt-1 text-[9px] font-bold tracking-wider text-gray-500 sm:text-[10px]">
                    {item.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ABOUT */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-2 lg:items-center">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <p className="mb-4 text-xs font-bold tracking-[4px] text-red-500">
            ABOUT OUR CLUB
          </p>

          <h2 className="text-4xl font-black leading-tight sm:text-5xl">
            MORE THAN A TEAM.
            <span className="block text-red-500">
              WE ARE FAMILY.
            </span>
          </h2>

          <p className="mt-7 max-w-xl text-sm leading-8 text-gray-400">
            Fearless Fighters XI सिर्फ एक टीम नहीं, एक परिवार है।
            हमारा लक्ष्य स्थानीय खिलाड़ियों को एक मंच देना और
            क्रिकेट के प्रति जुनून को आगे बढ़ाना है।
          </p>

          <p className="mt-4 text-sm leading-8 text-gray-400">
            We believe in discipline, teamwork, sportsmanship
            and never giving up.
          </p>

          <Link
            to="/players"
            className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-red-500"
          >
            Discover Our Club <ArrowRight size={18} />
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
          ].map((item, i) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                whileHover={{ y: -7 }}
                className={`rounded-2xl border border-white/10 bg-[#11141b] p-6 transition hover:border-red-500/40 ${
                  i % 2 === 1 ? "mt-8" : ""
                }`}
              >
                <Icon size={30} className="text-red-500" />

                <h3 className="mt-7 text-sm font-black">
                  {item.title}
                </h3>

                <p className="mt-2 text-xs text-gray-500">
                  {item.hindi}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* INFINITE PLAYER CAROUSEL */}
      <section className="overflow-hidden border-y border-white/10 bg-[#101218] py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-bold tracking-[4px] text-red-500">
                THE SQUAD
              </p>

              <h2 className="mt-3 text-4xl font-black">
                OUR FIGHTERS
                <span className="text-red-500">.</span>
              </h2>

              <p className="mt-3 text-sm text-gray-500">
                Meet the players. जानिए हमारे खिलाड़ियों को।
              </p>
            </div>

            <Link
              to="/players"
              className="text-sm font-bold text-red-500"
            >
              View Full Squad{" "}
              <ArrowUpRight size={17} className="inline" />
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

              <p className="mt-4 text-xs text-gray-500">
                Loading Our Fighters...
              </p>
            </div>
          </div>
        ) : playersError ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-red-400">
              {playersError}
            </p>

            <button
              onClick={fetchHomeData}
              className="mt-5 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white hover:bg-red-700"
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
            <Users
              size={38}
              className="mx-auto text-gray-600"
            />

            <p className="mt-4 text-sm text-gray-400">
              Players will appear here after they are added to the team.
            </p>
          </div>
        )}

        <p className="mt-8 text-center text-[10px] tracking-[3px] text-gray-600">
          OUR TEAM · OUR PRIDE · OUR FIGHT
        </p>
      </section>

      {/* MATCH CARDS */}
      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[4px] text-red-500">
              MATCH CENTER
            </p>

            <h2 className="mt-3 text-4xl font-black">
              UPCOMING MATCHES
              <span className="text-red-500">.</span>
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              आने वाले मुकाबले
            </p>
          </div>

          <Link
            to="/matches"
            className="text-sm font-bold text-red-500"
          >
            All Matches <ArrowRight size={17} className="inline" />
          </Link>
        </div>

        {matchesLoading ? (
          <div className="flex min-h-48 items-center justify-center">
            <RefreshCw
              size={28}
              className="animate-spin text-red-500"
            />
          </div>
        ) : matchesError ? (
          <div className="rounded-2xl border border-red-500/20 bg-[#11141b] px-5 py-12 text-center">
            <p className="text-sm text-red-400">
              {matchesError}
            </p>

            <button
              onClick={fetchHomeData}
              className="mt-5 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white hover:bg-red-700"
            >
              RETRY
            </button>
          </div>
        ) : upcomingMatches.length > 0 ? (
          <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 premium-scroll">
            {upcomingMatches.map((match, i) => (
              <motion.div
                key={match._id}
                whileHover={{ y: -7 }}
                className="min-w-[280px] flex-1 snap-start rounded-2xl border border-white/10 bg-[#11141b] p-6 sm:min-w-[340px]"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-red-500/10 px-3 py-2 text-[9px] font-bold tracking-widest text-red-400">
                    {String(match.status || "Upcoming").toUpperCase()}
                  </span>

                  <span className="text-xs text-gray-600">
                    MATCH {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="my-8 flex items-center justify-between gap-3 text-center">
                  <div className="min-w-0 flex-1">
                    <Trophy
                      size={33}
                      className="mx-auto text-red-500"
                    />

                    <p className="mt-3 text-xs font-black">
                      FF XI
                    </p>
                  </div>

                  <span className="text-xl font-black text-gray-600">
                    VS
                  </span>

                  <div className="min-w-0 flex-1">
                    <Shield
                      size={33}
                      className="mx-auto text-gray-500"
                    />

                    <p className="mt-3 truncate text-xs font-bold">
                      {match.opponent || "Opponent"}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <p className="text-xs text-gray-400">
                    {match.format || "Cricket Match"}
                  </p>

                  <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                    <CalendarDays size={15} />
                    {formatMatchDate(match.date)}
                  </p>

                  {match.time && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                      <Activity size={15} />
                      {match.time}
                    </p>
                  )}

                  {match.venue && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                      <MapPin size={15} />
                      <span className="truncate">
                        {match.venue}
                      </span>
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#11141b] px-5 py-14 text-center">
            <CalendarDays
              size={38}
              className="mx-auto text-gray-600"
            />

            <p className="mt-4 text-sm font-bold text-gray-300">
              No Upcoming Matches
            </p>

            <p className="mt-2 text-xs text-gray-500">
              नए मुकाबलों की जानकारी यहाँ दिखाई देगी।
            </p>
          </div>
        )}

        <p className="mt-2 text-center text-[10px] text-gray-600">
          Swipe or scroll horizontally to explore matches
        </p>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-5 pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-red-500/20 bg-[#171116] px-7 py-16 sm:px-14">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-red-600/15 blur-[90px]" />

          <div className="relative max-w-2xl">
            <p className="text-xs font-bold tracking-[4px] text-red-500">
              JOIN THE FAMILY
            </p>

            <h2 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
              YOUR GAME.
              <span className="block text-red-500">
                YOUR MOMENT.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-gray-400">
              क्रिकेट खेलने का जुनून है? हमारे साथ जुड़िए।
              Become a part of Fearless Fighters XI.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-bold text-white transition hover:bg-red-500"
            >
              Join Our Team <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
