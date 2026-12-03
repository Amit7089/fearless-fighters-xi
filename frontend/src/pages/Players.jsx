
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Users,
  Shield,
  UserRound,
  X,
  RefreshCw,
  Trophy,
  Activity,
  Target,
  SlidersHorizontal,
  ArrowDown,
} from "lucide-react";

import PlayerCard from "../components/PlayerCard";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const initialPlayers = [];

const filters = [
  "All",
  "Batsman",
  "Bowler",
  "All Rounder",
  "Wicketkeeper",
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const normalizePlayer = (player) => ({
  ...player,
  id: String(player._id || player.id),
  name: player.name || "",
  role: player.role || "",
  jersey: String(player.jersey ?? ""),
  position: player.position || "",
  battingStyle: player.battingStyle || "",
  bowlingStyle: player.bowlingStyle || "",
  photo: player.photo || "",
});

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch players from MongoDB backend
  const fetchPlayers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE}/api/players`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load players."
        );
      }

      const playerList = Array.isArray(result)
        ? result
        : result.data || result.players || [];

      setPlayers(playerList.map(normalizePlayer));
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Players API Error:", err);

      setError(
        err.message ||
          "Backend server se connection nahi ho pa raha hai."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  // Search and role filtering
  const filteredPlayers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return players.filter((player) => {
      const matchesRole =
        activeFilter === "All" ||
        player.role === activeFilter;

      const matchesSearch =
        player.name.toLowerCase().includes(searchText) ||
        player.role.toLowerCase().includes(searchText) ||
        player.jersey.toLowerCase().includes(searchText) ||
        player.position.toLowerCase().includes(searchText);

      return matchesRole && matchesSearch;
    });
  }, [players, activeFilter, search]);

  const roleCount = (role) =>
    players.filter((player) => player.role === role).length;

  const stats = [
    {
      label: "Total Players",
      value: players.length,
      icon: Users,
      accent: "text-red-400",
      glow: "bg-red-500/10",
    },
    {
      label: "Batsmen",
      value: roleCount("Batsman"),
      icon: Target,
      accent: "text-amber-400",
      glow: "bg-amber-500/10",
    },
    {
      label: "Bowlers",
      value: roleCount("Bowler"),
      icon: Activity,
      accent: "text-cyan-400",
      glow: "bg-cyan-500/10",
    },
    {
      label: "All Rounders",
      value: roleCount("All Rounder"),
      icon: Trophy,
      accent: "text-emerald-400",
      glow: "bg-emerald-500/10",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#08090d] text-white">

      {/* ================= HERO SECTION ================= */}
      <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#0d1017]">

        {/* Background effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-32 -top-40 h-[450px] w-[450px] rounded-full bg-red-600/10 blur-[120px]" />

          <div className="absolute -bottom-48 -left-32 h-[400px] w-[400px] rounded-full bg-orange-600/[0.07] blur-[120px]" />

          <div className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
              backgroundSize: "55px 55px",
            }}
          />

          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 45,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute -right-28 top-12 hidden h-[430px] w-[430px] rounded-full border border-red-500/10 md:block"
          >
            <div className="absolute left-16 top-10 h-4 w-4 rounded-full bg-red-500/40 blur-[2px]" />
          </motion.div>
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:py-24 lg:py-28">

          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 text-[10px] font-bold tracking-[3px] text-gray-500"
          >
            <span>HOME</span>
            <span className="text-gray-700">/</span>
            <span className="text-red-500">OUR PLAYERS</span>
          </motion.div>

          <div className="mt-10 grid gap-12 md:grid-cols-[1fr_auto] md:items-end">

            <div className="relative z-10">

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-3 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2.5"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                </span>

                <span className="text-[9px] font-black tracking-[2px] text-red-400">
                  OFFICIAL TEAM SQUAD
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="mt-7 text-5xl font-black leading-[0.95] tracking-tighter sm:text-7xl lg:text-8xl"
              >
                MEET OUR
                <span className="mt-2 block bg-gradient-to-r from-red-500 via-red-400 to-orange-400 bg-clip-text text-transparent">
                  FIGHTERS.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="mt-7 max-w-xl text-sm leading-8 text-gray-400 sm:text-base"
              >
                हमारी टीम, हमारी पहचान।
                Meet the fearless players who represent our club
                with passion, discipline and determination.
                Every player has a story. Every game is a battle.
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <a
                  href="#squad"
                  className="group inline-flex items-center gap-3 rounded-xl bg-red-600 px-6 py-4 text-xs font-black tracking-wider text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-1 hover:bg-red-500"
                >
                  EXPLORE THE SQUAD
                  <ArrowDown
                    size={16}
                    className="transition group-hover:translate-y-1"
                  />
                </a>

                <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-gray-500">
                  <Shield size={15} className="text-red-500" />
                  PLAY FEARLESS
                </div>
              </motion.div>
            </div>

            {/* Squad total */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85, x: 25 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.25,
              }}
              className="relative w-full max-w-xs overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl md:w-64"
            >
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-red-600/10 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <Users className="text-red-500" size={27} />

                  <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 text-[9px] font-bold tracking-widest text-green-400">
                    TEAM SQUAD
                  </span>
                </div>

                <motion.h2
                  key={players.length}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-7 text-6xl font-black tracking-tighter"
                >
                  {String(players.length).padStart(2, "0")}
                </motion.h2>

                <p className="mt-3 text-[10px] font-black tracking-[3px] text-gray-500">
                  REGISTERED PLAYERS
                </p>

                <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(players.length / 15, 1) * 100}%`,
                    }}
                    transition={{ duration: 1 }}
                    className="h-full bg-gradient-to-r from-red-600 to-orange-400"
                  />
                </div>

                <p className="mt-3 text-[10px] text-gray-600">
                  Fearless Fighters XI
                </p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-16 flex items-center gap-4"
          >
            <div className="h-px w-12 bg-red-500" />
            <span className="text-[9px] font-black tracking-[4px] text-gray-600">
              PLAY FEARLESS. FIGHT TILL THE END.
            </span>
          </motion.div>
        </div>
      </section>

      {/* ================= STATISTICS ================= */}
      <section className="relative mx-auto max-w-7xl px-5 py-10 sm:py-14">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -5 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#11141c] p-5 transition duration-300 hover:border-white/20 sm:p-6"
              >
                <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full ${stat.glow} blur-2xl transition duration-500 group-hover:scale-150`} />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black tracking-[2px] text-gray-500 sm:text-[10px]">
                      {stat.label.toUpperCase()}
                    </p>

                    <motion.p
                      key={stat.value}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl"
                    >
                      {String(stat.value).padStart(2, "0")}
                    </motion.p>
                  </div>

                  <div className={`rounded-xl border border-white/5 bg-white/[0.04] p-3 ${stat.accent}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <div className="mt-5 h-[2px] w-8 rounded-full bg-white/10 transition-all duration-500 group-hover:w-full group-hover:bg-red-500" />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ================= PLAYER DIRECTORY ================= */}
      <section
        id="squad"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-24 pt-6"
      >
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-9 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-red-500" />
              <span className="text-[10px] font-black tracking-[3px] text-red-400">
                THE TEAM
              </span>
            </div>

            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              THE <span className="text-red-500">SQUAD.</span>
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Explore our players, discover their roles and know the fighters.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-gray-600">
            <Activity size={15} className="text-red-500" />
            OFFICIAL PLAYER DIRECTORY
          </div>
        </motion.div>

        {/* Search and refresh */}
        <div className="mb-6 grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by player name, role, position or jersey..."
              className="w-full rounded-2xl border border-white/10 bg-[#11141c] py-4 pl-14 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-red-500/50 focus:ring-4 focus:ring-red-500/5"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={fetchPlayers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#11141c] px-6 py-4 text-xs font-bold text-gray-300 transition hover:border-red-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            REFRESH PLAYERS
          </button>
        </div>

        {/* Filters */}
        <div className="mb-8 rounded-2xl border border-white/10 bg-[#11141c] p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal
              size={15}
              className="text-red-500"
            />

            <span className="text-[9px] font-black tracking-[2px] text-gray-500">
              FILTER BY PLAYING ROLE
            </span>
          </div>

          <div className="premium-scroll flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 rounded-xl border px-5 py-3 text-[11px] font-bold transition duration-300 ${
                  activeFilter === filter
                    ? "border-red-500 bg-red-600 text-white shadow-lg shadow-red-600/20"
                    : "border-white/10 bg-white/[0.025] text-gray-400 hover:border-red-500/40 hover:bg-red-500/5 hover:text-white"
                }`}
              >
                {filter === "All" ? "ALL PLAYERS" : filter.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Results information */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-black text-white">
              {filteredPlayers.length}
            </span>{" "}
            of{" "}
            <span className="font-black text-white">
              {players.length}
            </span>{" "}
            players
          </p>

          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[9px] font-bold tracking-widest text-gray-500">
            {activeFilter === "All"
              ? "ALL ROLES"
              : activeFilter.toUpperCase()}
          </span>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#11141c]">
            <div className="relative">
              <div className="h-16 w-16 animate-spin rounded-full border-2 border-white/10 border-t-red-500" />
              <Shield
                size={23}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-red-500"
              />
            </div>

            <h3 className="mt-6 text-sm font-black tracking-widest text-white">
              LOADING THE SQUAD
            </h3>

            <p className="mt-2 text-xs text-gray-500">
              Fetching players from the team database...
            </p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl border border-red-500/20 bg-red-500/[0.04] px-5 py-16 text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
              <Shield size={30} className="text-red-500" />
            </div>

            <h3 className="mt-6 text-xl font-black">
              CONNECTION FAILED
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchPlayers}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-xs font-black transition hover:bg-red-500"
            >
              <RefreshCw size={15} />
              TRY AGAIN
            </button>
          </motion.div>
        )}

        {/* Player cards */}
        {!loading && !error && (
          <>
            {filteredPlayers.length > 0 ? (
              <motion.div
                layout
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                <AnimatePresence mode="popLayout">
                  {filteredPlayers.map((player) => (
                    <motion.div
                      key={player.id}
                      layout
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit={{
                        opacity: 0,
                        scale: 0.9,
                        y: 15,
                      }}
                      transition={{
                        layout: {
                          duration: 0.35,
                        },
                      }}
                    >
                      <PlayerCard player={player} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              /* Empty state */
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-white/10 bg-[#11141c] px-5 py-20 text-center"
              >
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03]">
                  <UserRound
                    size={38}
                    className="text-gray-600"
                  />
                </div>

                <h3 className="mt-6 text-2xl font-black">
                  {players.length === 0
                    ? "NO PLAYERS YET"
                    : "NO PLAYERS FOUND"}
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
                  {players.length === 0
                    ? "अभी टीम में कोई खिलाड़ी Registered नहीं है। Admin Panel से खिलाड़ियों को जोड़ें।"
                    : "इस Search या Filter से कोई खिलाड़ी नहीं मिला। Search बदलकर दोबारा प्रयास करें।"}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("All");
                  }}
                  className="mt-7 rounded-xl bg-red-600 px-6 py-3.5 text-xs font-black transition hover:bg-red-500"
                >
                  RESET FILTERS
                </button>
              </motion.div>
            )}
          </>
        )}

        {/* Last updated */}
        {!loading && !error && lastUpdated && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[10px] text-gray-600">
            <Activity size={13} className="text-green-500" />
            Database connected · Last refreshed{" "}
            {lastUpdated.toLocaleTimeString()}
          </div>
        )}
      </section>
    </main>
  );
}
