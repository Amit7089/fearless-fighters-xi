import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  MapPin,
  Clock3,
  Trophy,
  ArrowUpRight,
  Search,
  Filter,
  Activity,
  ChevronRight,
  X,
  Swords,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const statusFilters = [
  "All Matches",
  "Upcoming",
  "Live",
  "Completed",
];

const formatFilters = [
  "All Formats",
  "T10",
  "T20",
  "ODI",
  "Test",
];

// Opponent के initials बनाएँ।
function getShortName(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "OP";
}

// MongoDB Match को frontend format में बदलें।
function normalizeMatch(match) {
  return {
    ...match,
    id: String(match._id || match.id || ""),
    opponent: String(match.opponent || "Opponent"),
    shortOpponent: getShortName(
      String(match.opponent || "Opponent")
    ),
    date: match.date || "Date not announced",
    time: match.time || "Time not announced",
    venue: match.venue || "Venue to be announced",
    format: match.format || "T20",
    status: match.status || "Upcoming",
    competition: match.competition || "Match Fixture",
    scorer: match.scorer || "",
  };
}

// Match Card
function MatchCard({ match, index, onSelect }) {
  const completed = match.status === "Completed";
  const live = match.status === "Live";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12151d] transition duration-300 hover:-translate-y-1 hover:border-red-500/40 hover:shadow-[0_18px_45px_rgba(220,38,38,0.08)]"
    >
      {/* CARD HEADER */}
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1.5 text-[9px] font-black tracking-widest ${
              completed
                ? "bg-green-500/10 text-green-400"
                : live
                ? "bg-red-500/10 text-red-400"
                : "bg-yellow-500/10 text-yellow-400"
            }`}
          >
            {live ? "● LIVE" : match.status.toUpperCase()}
          </span>

          <span className="text-[10px] font-bold text-gray-500">
            {match.format}
          </span>
        </div>

        <span className="text-[10px] font-bold text-gray-600">
          #{match.id.slice(-6).toUpperCase()}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-[10px] font-bold tracking-widest text-gray-500">
          {match.competition.toUpperCase()}
        </p>

        {/* TEAMS */}
        <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="min-w-0 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-lg font-black text-red-400">
              FF
            </div>

            <h3 className="mt-3 text-xs font-black leading-5 text-white sm:text-sm">
              Fearless Fighters XI
            </h3>
          </div>

          <div className="flex flex-col items-center">
            <Swords size={21} className="text-gray-500" />

            <span className="mt-2 text-[9px] font-black tracking-widest text-gray-600">
              VS
            </span>
          </div>

          <div className="min-w-0 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-lg font-black text-gray-300">
              {match.shortOpponent}
            </div>

            <h3 className="mt-3 break-words text-xs font-black leading-5 text-white sm:text-sm">
              {match.opponent}
            </h3>
          </div>
        </div>

        {/* MATCH STATUS MESSAGE */}
        {completed ? (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/[0.05] p-4">
            <p className="text-center text-xs font-black tracking-widest text-green-400">
              ✓ MATCH COMPLETED
            </p>

            <p className="mt-2 text-center text-[10px] text-gray-400">
              Official match result is available.
            </p>

            <Link
              to={`/match-result/${match.id}`}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-xs font-black text-white transition hover:bg-green-700"
            >
              VIEW FULL SCORECARD
              <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : live ? (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4">
            <p className="text-center text-xs font-bold text-red-400">
              MATCH IS LIVE
            </p>

            <p className="mt-2 text-center text-[10px] text-gray-500">
              Follow the live match updates.
            </p>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-yellow-500/10 bg-yellow-500/[0.04] p-4">
            <p className="text-center text-xs font-bold text-yellow-300">
              UPCOMING MATCH
            </p>

            <p className="mt-2 text-center text-[10px] text-gray-500">
              Get ready for the next challenge.
            </p>
          </div>
        )}

        {/* MATCH DETAILS */}
        <div className="mt-5 space-y-3 border-t border-white/[0.07] pt-5">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <CalendarDays
              size={15}
              className="shrink-0 text-red-500"
            />
            {match.date}
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-400">
            <Clock3
              size={15}
              className="shrink-0 text-red-500"
            />
            {match.time}
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-400">
            <MapPin
              size={15}
              className="shrink-0 text-red-500"
            />
            {match.venue}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelect(match)}
          className="mt-6 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs font-bold text-gray-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-white"
        >
          View Match Details
          <ArrowUpRight
            size={16}
            className="text-red-400"
          />
        </button>
      </div>
    </motion.article>
  );
}

// Match Details Modal
function MatchModal({ match, onClose }) {
  if (!match) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#151820] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <p className="text-[10px] font-black tracking-widest text-red-400">
              MATCH DETAILS
            </p>

            <h2 className="mt-1 text-lg font-black">
              #{match.id.slice(-6).toUpperCase()}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/5 p-2 text-gray-400 hover:text-white"
            aria-label="Close match details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="text-center">
            <span className="rounded-full bg-red-500/10 px-3 py-2 text-[10px] font-black text-red-400">
              {match.format} · {match.status}
            </span>

            <h3 className="mt-6 text-xl font-black">
              FEARLESS FIGHTERS XI
            </h3>

            <p className="my-3 text-xs font-black text-gray-600">
              VS
            </p>

            <h3 className="text-xl font-black">
              {match.opponent}
            </h3>
          </div>

          <div className="mt-7 space-y-4 rounded-xl border border-white/10 bg-white/[0.025] p-5">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">
                Competition
              </span>

              <span className="text-right font-bold">
                {match.competition}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Date</span>

              <span className="text-right font-bold">
                {match.date}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Time</span>

              <span className="text-right font-bold">
                {match.time}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Venue</span>

              <span className="text-right font-bold">
                {match.venue}
              </span>
            </div>

            {match.scorer && (
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-gray-500">
                  Assigned Scorer
                </span>

                <span className="text-right font-bold">
                  {match.scorer}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">
                Match Status
              </span>

              <span
                className={`text-right font-bold ${
                  match.status === "Live"
                    ? "text-red-400"
                    : match.status === "Completed"
                    ? "text-green-400"
                    : "text-yellow-400"
                }`}
              >
                {match.status}
              </span>
            </div>
          </div>

          {/* COMPLETED MATCH RESULT BUTTON */}
          {match.status === "Completed" ? (
            <Link
              to={`/match-result/${match.id}`}
              onClick={onClose}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-xs font-black text-white transition hover:bg-green-700"
            >
              <Trophy size={16} />
              VIEW MATCH RESULT
              <ArrowUpRight size={16} />
            </Link>
          ) : (
            <p className="mt-5 text-center text-[10px] leading-5 text-gray-600">
              {match.status === "Live"
                ? "Live score updates are available in the live score section."
                : "Match scorecard will be available when the match is completed."}
            </p>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-red-600 py-3 text-xs font-black text-white transition hover:bg-red-700"
          >
            CLOSE
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function Matches() {
  const [matches, setMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeStatus, setActiveStatus] = useState("All Matches");
  const [activeFormat, setActiveFormat] = useState("All Formats");
  const [search, setSearch] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);

  // MongoDB से Matches लाएँ।
  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/api/matches`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Matches load नहीं हो पाए।"
        );
      }

      // API response handling
      const matchList = Array.isArray(result)
        ? result
        : Array.isArray(result.matches)
        ? result.matches
        : Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.matches)
        ? result.data.matches
        : [];

      setMatches(matchList.map(normalizeMatch));
    } catch (err) {
      console.error("Public Matches API Error:", err);

      setError(
        err.message ||
          "Server से connection नहीं हो पा रहा है।"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial API call
  useEffect(() => {
    fetchMatches();
  }, []);

  // Search और Filters
  const filteredMatches = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return matches.filter((match) => {
      const statusMatch =
        activeStatus === "All Matches" ||
        match.status === activeStatus;

      const formatMatch =
        activeFormat === "All Formats" ||
        match.format === activeFormat;

      const searchMatch =
        match.opponent.toLowerCase().includes(searchText) ||
        match.competition.toLowerCase().includes(searchText) ||
        match.id.toLowerCase().includes(searchText) ||
        match.venue.toLowerCase().includes(searchText);

      return (
        statusMatch &&
        formatMatch &&
        searchMatch
      );
    });
  }, [matches, activeStatus, activeFormat, search]);

  // Match Statistics
  const upcomingCount = matches.filter(
    (match) => match.status === "Upcoming"
  ).length;

  const completedCount = matches.filter(
    (match) => match.status === "Completed"
  ).length;

  const liveCount = matches.filter(
    (match) => match.status === "Live"
  ).length;

  // Loading Screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08090d] text-white">
        <div className="text-center">
          <RefreshCw
            size={35}
            className="mx-auto animate-spin text-red-500"
          />

          <p className="mt-4 text-sm text-gray-400">
            Loading Match Center...
          </p>
        </div>
      </div>
    );
  }

  // API Error Screen
  if (error && matches.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08090d] px-4 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-red-500/20 bg-[#12151d] p-8 text-center">
          <AlertCircle
            size={38}
            className="mx-auto text-red-400"
          />

          <h2 className="mt-5 text-2xl font-black">
            Unable to Load Matches
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchMatches}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-xs font-black hover:bg-red-700"
          >
            <RefreshCw size={15} />
            TRY AGAIN
          </button>

          <Link
            to="/"
            className="mt-5 block text-xs text-gray-500 hover:text-white"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090d] text-white">

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#10131b]">
        <div className="absolute -right-40 -top-40 h-[450px] w-[450px] rounded-full bg-red-600/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:py-24">
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-[3px] text-gray-500">
            <Link to="/" className="hover:text-white">
              HOME
            </Link>

            <ChevronRight size={13} />

            <span className="text-red-400">
              MATCH CENTER
            </span>
          </div>

          <div className="mt-9 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-[10px] font-black tracking-widest text-red-400">
                <Activity size={14} />
                OFFICIAL MATCH CENTER
              </span>

              <h1 className="mt-7 text-5xl font-black leading-[1.05] sm:text-7xl">
                MATCH
                <span className="block text-red-500">
                  CENTRE.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-gray-400">
                हर मैच, हर मुकाबला और हर जीत की जानकारी।
                Follow Fearless Fighters XI fixtures, match
                results and team performance.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-6 md:min-w-56">
              <Swords
                size={27}
                className="text-red-500"
              />

              <p className="mt-4 text-3xl font-black">
                {matches.length.toString().padStart(2, "0")}
              </p>

              <p className="mt-1 text-[10px] font-bold tracking-widest text-gray-500">
                MATCH RECORDS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* API ERROR BANNER */}
      {error && (
        <div className="mx-auto mt-5 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5">
          <p className="flex items-center gap-2 text-xs text-red-400">
            <AlertCircle size={16} />
            {error}
          </p>

          <button
            type="button"
            onClick={fetchMatches}
            className="rounded-lg border border-red-500/30 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/10"
          >
            Retry
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 py-9 sm:grid-cols-4">
        {[
          {
            label: "Total Matches",
            value: matches.length,
            icon: CalendarDays,
          },
          {
            label: "Upcoming",
            value: upcomingCount,
            icon: Clock3,
          },
          {
            label: "Completed",
            value: completedCount,
            icon: Activity,
          },
          {
            label: "Live Matches",
            value: liveCount,
            icon: Trophy,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#12151d] p-5"
            >
              <Icon
                size={21}
                className="text-red-500"
              />

              <p className="mt-4 text-3xl font-black">
                {item.value.toString().padStart(2, "0")}
              </p>

              <p className="mt-2 text-[10px] font-bold tracking-widest text-gray-500">
                {item.label.toUpperCase()}
              </p>
            </div>
          );
        })}
      </section>

      {/* MATCH LIST */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-black tracking-[3px] text-red-500">
              FIXTURES & RESULTS
            </p>

            <h2 className="mt-2 text-3xl font-black">
              ALL MATCHES
            </h2>

            <p className="mt-2 text-xs text-gray-500">
              Match schedule and team results
            </p>
          </div>

          <div className="flex w-full gap-2 lg:max-w-sm">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search opponent or match..."
                className="w-full rounded-xl border border-white/10 bg-[#151820] py-4 pl-11 pr-11 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-red-500/50"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={fetchMatches}
              title="Refresh Matches"
              className="rounded-xl border border-white/10 bg-[#151820] px-4 text-gray-400 transition hover:border-red-500/40 hover:text-white"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {/* STATUS FILTERS */}
        <div className="premium-scroll mt-8 flex gap-3 overflow-x-auto pb-3">
          {statusFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveStatus(filter)}
              className={`shrink-0 rounded-full border px-5 py-3 text-xs font-bold transition ${
                activeStatus === filter
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-white/10 bg-[#12151d] text-gray-400 hover:text-white"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* FORMAT FILTERS */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-2 flex items-center gap-2 text-[10px] font-bold tracking-widest text-gray-600">
            <Filter size={14} />
            FORMAT
          </span>

          {formatFilters.map((format) => (
            <button
              key={format}
              type="button"
              onClick={() => setActiveFormat(format)}
              className={`rounded-lg px-4 py-2 text-[10px] font-bold transition ${
                activeFormat === format
                  ? "bg-white text-black"
                  : "border border-white/10 text-gray-400 hover:text-white"
              }`}
            >
              {format}
            </button>
          ))}
        </div>

        <div className="mb-6 mt-8 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-black text-white">
              {filteredMatches.length}
            </span>{" "}
            matches
          </p>

          <span className="text-[9px] font-bold tracking-widest text-gray-600">
            FEARLESS FIGHTERS XI
          </span>
        </div>

        {/* MATCH CARDS */}
        {filteredMatches.length > 0 ? (
          <motion.div
            layout
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredMatches.map((match, index) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  index={index}
                  onSelect={setSelectedMatch}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#12151d] px-5 py-16 text-center">
            <Search
              size={35}
              className="mx-auto text-gray-600"
            />

            <h3 className="mt-5 text-xl font-black">
              No Matches Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Search या filters change करके देखें।
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveStatus("All Matches");
                setActiveFormat("All Formats");
              }}
              className="mt-6 rounded-lg bg-red-600 px-5 py-3 text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* MATCH MODAL */}
      <AnimatePresence>
        {selectedMatch && (
          <MatchModal
            match={selectedMatch}
            onClose={() => setSelectedMatch(null)}
          />
        )}
      </AnimatePresence>

      {/* BOTTOM BANNER */}
      <section className="border-t border-white/10 bg-[#10131b] px-5 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-[10px] font-black tracking-[3px] text-red-500">
              PLAY FEARLESS
            </p>

            <h2 className="mt-2 text-2xl font-black">
              EVERY MATCH IS A NEW CHALLENGE.
            </h2>
          </div>

          <Link
            to="/players"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-4 text-xs font-black transition hover:bg-red-700"
          >
            MEET OUR SQUAD
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}