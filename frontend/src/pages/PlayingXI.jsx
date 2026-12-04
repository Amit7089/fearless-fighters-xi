import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Search,
  Shield,
  Crown,
  CheckCircle2,
  Save,
  RotateCcw,
  UserRound,
  Trophy,
  CalendarDays,
  MapPin,
  Trash2,
  RefreshCw,
  AlertCircle,
  UserCheck,
  Swords,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const filters = [
  "All",
  "Batsman",
  "Bowler",
  "All Rounder",
  "Wicketkeeper",
];

const EMPTY_LINEUP = {
  selectedIds: [],
  captain: "",
  viceCaptain: "",
  wicketkeeper: "",
  savedAt: "",
};

function normalizePlayer(player) {
  return {
    ...player,
    id: String(player._id || player.id),
    name: player.name || "Unknown Player",
    jersey: String(player.jersey ?? player.jerseyNumber ?? ""),
    role: player.role || "Player",
    photo: player.photo || player.image || "",
    position: player.position || "",
  };
}

function getId(value) {
  if (!value) return "";

  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }

  return String(value);
}

function normalizeTeamLineup(item, prefix = "") {
  const selectedKey = prefix
    ? `${prefix}SelectedIds`
    : "selectedIds";

  const captainKey = prefix
    ? `${prefix}Captain`
    : "captain";

  const viceCaptainKey = prefix
    ? `${prefix}ViceCaptain`
    : "viceCaptain";

  const wicketkeeperKey = prefix
    ? `${prefix}Wicketkeeper`
    : "wicketkeeper";

  return {
    selectedIds: (item[selectedKey] || [])
      .map(getId)
      .filter(Boolean),

    captain: getId(item[captainKey]),
    viceCaptain: getId(item[viceCaptainKey]),
    wicketkeeper: getId(item[wicketkeeperKey]),
    savedAt: item.savedAt || item.updatedAt || "",
  };
}

function normalizeLineup(item) {
  return {
    fearless: normalizeTeamLineup(item),
    opponent: normalizeTeamLineup(item, "opponent"),
  };
}

export default function PlayingXI() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [matches, setMatches] = useState([]);
  const [players, setPlayers] = useState([]);

  // Opponent roster
  const [opponentPlayers, setOpponentPlayers] = useState([]);
  const [opponentPlayersLoading, setOpponentPlayersLoading] = useState(false);
  const [opponentPlayersError, setOpponentPlayersError] = useState("");

  const [matchesLoading, setMatchesLoading] = useState(true);
  const [playersLoading, setPlayersLoading] = useState(true);
  const [lineupsLoading, setLineupsLoading] = useState(true);

  const [matchesError, setMatchesError] = useState("");
  const [playersError, setPlayersError] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [matchId, setMatchId] = useState(
    () => searchParams.get("matchId") || ""
  );

  const [activeTeam, setActiveTeam] = useState("fearless");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [selectedIds, setSelectedIds] = useState([]);
  const [captain, setCaptain] = useState("");
  const [viceCaptain, setViceCaptain] = useState("");
  const [wicketkeeper, setWicketkeeper] = useState("");

  const [lineups, setLineups] = useState({});
  const [message, setMessage] = useState("");

  // --------------------------------------------------
  // FETCH MATCHES
  // --------------------------------------------------

  const fetchMatches = async () => {
    try {
      setMatchesLoading(true);
      setMatchesError("");

      const response = await fetch(`${API_BASE}/api/matches`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Matches load नहीं हो पाए।"
        );
      }

      const matchList = Array.isArray(result)
        ? result
        : result.data || [];

      setMatches(
        matchList.map((match) => ({
          ...match,
          id: String(match._id || match.id),
          title: `Fearless Fighters XI vs ${match.opponent || "Opponent"}`,
          date: match.date || "Date not set",
          time: match.time || "",
          venue: match.venue || "Venue not set",
          format: match.format || "T20",
          status: match.status || "Upcoming",
          scorer: match.scorer || "",
        }))
      );
    } catch (error) {
      console.error("Matches API Error:", error);

      setMatchesError(
        error.message || "Matches load नहीं हो पाए।"
      );
    } finally {
      setMatchesLoading(false);
    }
  };

  // --------------------------------------------------
  // FETCH CLUB PLAYERS
  // --------------------------------------------------

  const fetchPlayers = async () => {
    try {
      setPlayersLoading(true);
      setPlayersError("");

      const response = await fetch(`${API_BASE}/api/players`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Players load नहीं हो पाए।"
        );
      }

      const playerList = Array.isArray(result)
        ? result
        : result.data || result.players || [];

      setPlayers(playerList.map(normalizePlayer));
    } catch (error) {
      console.error("Players API Error:", error);

      setPlayersError(
        error.message || "Players load नहीं हो पाए।"
      );
    } finally {
      setPlayersLoading(false);
    }
  };

  // --------------------------------------------------
  // FETCH APPROVED OPPONENT ROSTER
  // --------------------------------------------------

  const fetchOpponentPlayers = async (id = matchId) => {
    if (!id) {
      setOpponentPlayers([]);
      setOpponentPlayersError("");
      return;
    }

    try {
      setOpponentPlayersLoading(true);
      setOpponentPlayersError("");

      const response = await fetch(
        `${API_BASE}/api/opponent-teams/roster/${encodeURIComponent(id)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Opponent roster load नहीं हुई।"
        );
      }

      const rosterPlayers = result.data?.players || [];

      setOpponentPlayers(
        rosterPlayers.map(normalizePlayer)
      );
    } catch (error) {
      console.error("Opponent Roster API Error:", error);

      setOpponentPlayers([]);

      setOpponentPlayersError(
        error.message || "Opponent roster load नहीं हुई।"
      );
    } finally {
      setOpponentPlayersLoading(false);
    }
  };

  // --------------------------------------------------
  // FETCH SAVED PLAYING XI
  // --------------------------------------------------

  const fetchLineups = async () => {
    try {
      setLineupsLoading(true);

      const response = await fetch(
        `${API_BASE}/api/playing-xi`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Playing XI load नहीं हो पाई।"
        );
      }

      const lineupList = Array.isArray(result)
        ? result
        : result.data || [];

      const lineupMap = {};

      lineupList.forEach((item) => {
        if (item.matchId) {
          lineupMap[String(item.matchId)] =
            normalizeLineup(item);
        }
      });

      setLineups(lineupMap);
    } catch (error) {
      console.error("Playing XI API Error:", error);

      setMessage(
        error.message || "Saved Playing XI load नहीं हो पाई।"
      );
    } finally {
      setLineupsLoading(false);
    }
  };

  // --------------------------------------------------
  // INITIAL LOAD
  // --------------------------------------------------

  useEffect(() => {
    fetchMatches();
    fetchPlayers();
    fetchLineups();
  }, []);

  // --------------------------------------------------
  // LOAD OPPONENT PLAYERS WHEN MATCH CHANGES
  // --------------------------------------------------

  useEffect(() => {
    if (matchId) {
      fetchOpponentPlayers(matchId);
    } else {
      setOpponentPlayers([]);
    }
  }, [matchId]);

  // --------------------------------------------------
  // MATCH SELECTION
  // --------------------------------------------------

  useEffect(() => {
    if (matches.length === 0) {
      setMatchId("");
      return;
    }

    const requestedId = searchParams.get("matchId");

    if (
      requestedId &&
      matches.some((match) => match.id === requestedId)
    ) {
      if (matchId !== requestedId) {
        setMatchId(requestedId);
      }

      return;
    }

    if (!matches.some((match) => match.id === matchId)) {
      const nextId = matches[0].id;

      setMatchId(nextId);

      setSearchParams(
        { matchId: nextId },
        { replace: true }
      );
    }
  }, [matches, matchId, searchParams, setSearchParams]);

  // --------------------------------------------------
  // CURRENT MATCH DATA
  // --------------------------------------------------

  const currentMatch = matches.find(
    (match) => match.id === matchId
  );

  const currentSavedLineup = lineups[matchId] || {
    fearless: EMPTY_LINEUP,
    opponent: EMPTY_LINEUP,
  };

  const activeSavedLineup =
    currentSavedLineup[activeTeam] || EMPTY_LINEUP;

  // --------------------------------------------------
  // ACTIVE TEAM PLAYERS
  // --------------------------------------------------

  const activePlayers =
    activeTeam === "fearless"
      ? players
      : opponentPlayers;

  const activePlayersLoading =
    activeTeam === "fearless"
      ? playersLoading
      : opponentPlayersLoading;

  const activePlayersError =
    activeTeam === "fearless"
      ? playersError
      : opponentPlayersError;

  // --------------------------------------------------
  // LOAD SAVED SELECTION WHEN TEAM OR MATCH CHANGES
  // --------------------------------------------------

  useEffect(() => {
    if (
      !matchId ||
      activePlayersLoading ||
      lineupsLoading
    ) {
      return;
    }

    const saved = (
      lineups[matchId] || {
        fearless: EMPTY_LINEUP,
        opponent: EMPTY_LINEUP,
      }
    )[activeTeam] || EMPTY_LINEUP;

    const validIds = new Set(
      activePlayers.map((player) => String(player.id))
    );

    const cleanIds = (saved.selectedIds || [])
      .map(String)
      .filter((id) => validIds.has(id))
      .slice(0, 11);

    setSelectedIds(cleanIds);

    setCaptain(
      cleanIds.includes(String(saved.captain))
        ? String(saved.captain)
        : ""
    );

    setViceCaptain(
      cleanIds.includes(String(saved.viceCaptain))
        ? String(saved.viceCaptain)
        : ""
    );

    setWicketkeeper(
      cleanIds.includes(String(saved.wicketkeeper))
        ? String(saved.wicketkeeper)
        : ""
    );

    setMessage("");
  }, [
    matchId,
    activeTeam,
    lineups,
    activePlayers,
    activePlayersLoading,
    lineupsLoading,
  ]);

  // --------------------------------------------------
  // SELECTED PLAYERS
  // --------------------------------------------------

  const selectedPlayers = useMemo(
    () =>
      activePlayers.filter((player) =>
        selectedIds.includes(String(player.id))
      ),
    [activePlayers, selectedIds]
  );

  // --------------------------------------------------
  // FILTER PLAYERS
  // --------------------------------------------------

  const filteredPlayers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return activePlayers.filter((player) => {
      const name = String(player.name || "").toLowerCase();
      const jersey = String(player.jersey || "");
      const position = String(player.position || "").toLowerCase();

      const matchesSearch =
        name.includes(searchText) ||
        jersey.includes(searchText) ||
        position.includes(searchText);

      const matchesRole =
        roleFilter === "All" ||
        player.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [activePlayers, search, roleFilter]);

  // --------------------------------------------------
  // CHANGE MATCH
  // --------------------------------------------------

  const handleMatchChange = (id) => {
    setMatchId(id);
    setSearchParams(id ? { matchId: id } : {});
    setMessage("");
  };

  // --------------------------------------------------
  // CHANGE TEAM
  // --------------------------------------------------

  const handleTeamChange = (team) => {
    if (team === activeTeam) return;

    setActiveTeam(team);
    setSearch("");
    setRoleFilter("All");
    setMessage("");
  };

  // --------------------------------------------------
  // TOGGLE PLAYER
  // --------------------------------------------------

  const togglePlayer = (playerId) => {
    const id = String(playerId);

    if (selectedIds.includes(id)) {
      setSelectedIds((prev) =>
        prev.filter((item) => item !== id)
      );

      if (captain === id) setCaptain("");
      if (viceCaptain === id) setViceCaptain("");
      if (wicketkeeper === id) setWicketkeeper("");

      setMessage("");
      return;
    }

    if (selectedIds.length >= 11) {
      setMessage(
        "Playing XI में अधिकतम 11 खिलाड़ी ही चुन सकते हैं।"
      );

      return;
    }

    setSelectedIds((prev) => [...prev, id]);
    setMessage("");
  };

  // --------------------------------------------------
  // SAVE PLAYING XI
  // --------------------------------------------------

  const savePlayingXI = async () => {
    if (!matchId) {
      setMessage("पहले Admin Dashboard में एक मैच बनाएँ।");
      return;
    }

    if (selectedIds.length !== 11) {
      setMessage("कृपया बिल्कुल 11 खिलाड़ियों का चयन करें।");
      return;
    }

    if (!captain || !viceCaptain || !wicketkeeper) {
      setMessage(
        "Captain, Vice-Captain और Wicketkeeper चुनना जरूरी है।"
      );

      return;
    }

    if (captain === viceCaptain) {
      setMessage(
        "Captain और Vice-Captain अलग-अलग खिलाड़ी होने चाहिए।"
      );

      return;
    }

    if (
      !selectedIds.includes(captain) ||
      !selectedIds.includes(viceCaptain) ||
      !selectedIds.includes(wicketkeeper)
    ) {
      setMessage(
        "सभी responsibilities चुने गए 11 खिलाड़ियों में से होनी चाहिए।"
      );

      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await fetch(
        `${API_BASE}/api/playing-xi`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            matchId,
            team: activeTeam,
            selectedIds,
            captain,
            viceCaptain,
            wicketkeeper,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Playing XI save नहीं हुई।"
        );
      }

      const savedTeam = {
        selectedIds: [...selectedIds],
        captain,
        viceCaptain,
        wicketkeeper,
        savedAt: new Date().toISOString(),
      };

      setLineups((prev) => {
        const existing = prev[matchId] || {
          fearless: EMPTY_LINEUP,
          opponent: EMPTY_LINEUP,
        };

        return {
          ...prev,
          [matchId]: {
            ...existing,
            [activeTeam]: savedTeam,
          },
        };
      });

      setMessage(
        result.message ||
          `${activeTeam === "fearless" ? "Fearless Fighters XI" : "Opponent Team"} की Playing XI सेव हो गई!`
      );
    } catch (error) {
      console.error("Save Playing XI Error:", error);

      setMessage(error.message || "कुछ गलत हो गया।");
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // RESET CURRENT SELECTION
  // --------------------------------------------------

  const resetSelection = () => {
    setSelectedIds([]);
    setCaptain("");
    setViceCaptain("");
    setWicketkeeper("");
    setMessage("");
  };

  // --------------------------------------------------
  // DELETE SAVED LINEUPS
  // --------------------------------------------------

  const clearSavedLineup = async () => {
    if (!matchId) return;

    const confirmed = window.confirm(
      "यह विकल्प इस मैच की दोनों टीमों की Saved Playing XI हटा देगा। क्या आप जारी रखना चाहते हैं?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setMessage("");

      const response = await fetch(
        `${API_BASE}/api/playing-xi/${encodeURIComponent(matchId)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Playing XI delete नहीं हुई।"
        );
      }

      setLineups((prev) => {
        const updated = { ...prev };
        delete updated[matchId];
        return updated;
      });

      resetSelection();

      setMessage(
        result.message ||
          "इस मैच की दोनों टीमों की Saved Playing XI हटा दी गई है।"
      );
    } catch (error) {
      console.error("Delete Playing XI Error:", error);

      setMessage(error.message || "Delete करने में समस्या आई।");
    } finally {
      setDeleting(false);
    }
  };

  // --------------------------------------------------
  // STATUS STYLE
  // --------------------------------------------------

  const getStatusStyle = (status) => {
    if (status === "Live") {
      return "bg-red-500/10 text-red-400 border-red-500/20";
    }

    if (status === "Completed") {
      return "bg-green-500/10 text-green-400 border-green-500/20";
    }

    return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  };

  // --------------------------------------------------
  // TEAM DETAILS
  // --------------------------------------------------

  const opponentName =
    currentMatch?.opponent || "Opponent";

  const teamName =
    activeTeam === "fearless"
      ? "Fearless Fighters XI"
      : opponentName;

  const otherTeamName =
    activeTeam === "fearless"
      ? opponentName
      : "Fearless Fighters XI";

  const otherTeamSaved =
    activeTeam === "fearless"
      ? currentSavedLineup.opponent?.selectedIds?.length === 11
      : currentSavedLineup.fearless?.selectedIds?.length === 11;

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (matchesLoading || playersLoading || lineupsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08090d] text-white">
        <div className="text-center">
          <RefreshCw
            size={34}
            className="mx-auto animate-spin text-red-500"
          />

          <p className="mt-4 text-sm text-gray-400">
            Loading Playing XI data...
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // MATCH ERROR
  // --------------------------------------------------

  if (matchesError && matches.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08090d] px-4 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-red-500/20 bg-[#11141c] p-7 text-center">
          <AlertCircle
            size={35}
            className="mx-auto text-red-400"
          />

          <h1 className="mt-5 text-2xl font-black">
            Matches Load Failed
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            {matchesError}
          </p>

          <button
            type="button"
            onClick={fetchMatches}
            className="mt-6 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold hover:bg-red-500"
          >
            Try Again
          </button>

          <Link
            to="/admin"
            className="mt-4 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // NO MATCHES
  // --------------------------------------------------

  if (matches.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08090d] px-4 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#11141c] p-7 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
            <Trophy size={30} />
          </div>

          <h1 className="mt-5 text-2xl font-black">
            No Matches Available
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            Playing XI चुनने से पहले Admin Dashboard में
            एक मैच Create करें।
          </p>

          <Link
            to="/admin"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold hover:bg-red-500"
          >
            <ArrowLeft size={17} />
            Go to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#08090d] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/admin"
              className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-red-400"
            >
              <ArrowLeft size={16} />
              Back to Admin Dashboard
            </Link>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-red-500">
              Fearless Fighters XI
            </p>

            <h1 className="text-3xl font-black sm:text-4xl">
              Playing XI{" "}
              <span className="text-red-500">Selection</span>
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              दोनों टीमों की Playing XI अलग-अलग चुनें और सेव करें।
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#12151d] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-red-500/10 p-3 text-red-500">
                <Users size={23} />
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Selected Players
                </p>

                <p className="text-2xl font-black tabular-nums">
                  {selectedIds.length}
                  <span className="text-gray-500"> / 11</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {matchesError && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
            <span className="flex items-center gap-2">
              <AlertCircle size={17} />
              {matchesError}
            </span>

            <button
              type="button"
              onClick={fetchMatches}
              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-500"
            >
              Retry Matches
            </button>
          </div>
        )}

        {/* MATCH SELECTOR */}
        <div className="mb-6 rounded-2xl border border-white/10 bg-[#11141c] p-5">
          <label className="mb-2 block text-sm font-semibold text-gray-300">
            Select Match
          </label>

          <select
            value={matchId}
            onChange={(e) => handleMatchChange(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#08090d] px-4 py-3 text-white outline-none focus:border-red-500 sm:max-w-xl"
          >
            {matches.map((match) => (
              <option key={match.id} value={match.id}>
                {match.title} — {match.format}
              </option>
            ))}
          </select>

          {currentMatch && (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Trophy size={14} className="text-yellow-500" />
                  {currentMatch.format}
                </span>

                <span className="flex items-center gap-1">
                  <CalendarDays size={14} />
                  {currentMatch.date}
                </span>

                {currentMatch.time && (
                  <span>{currentMatch.time}</span>
                )}

                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {currentMatch.venue}
                </span>

                <span
                  className={`rounded-full border px-3 py-1 ${getStatusStyle(currentMatch.status)}`}
                >
                  {currentMatch.status}
                </span>
              </div>

              {currentMatch.scorer && (
                <p className="mt-3 text-xs text-gray-500">
                  Assigned Scorer: {currentMatch.scorer}
                </p>
              )}
            </>
          )}
        </div>

        {/* TEAM SELECTOR */}
        <div className="mb-6 rounded-2xl border border-white/10 bg-[#11141c] p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Swords size={20} className="text-red-400" />
            <h2 className="font-bold">Select Team</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            {/* HOME TEAM */}
            <button
              type="button"
              onClick={() => handleTeamChange("fearless")}
              className={`rounded-xl border p-4 text-left transition ${
                activeTeam === "fearless"
                  ? "border-red-500 bg-red-500/10"
                  : "border-white/10 bg-[#08090d] hover:border-white/30"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
                    Home Team
                  </p>

                  <p className="mt-1 font-black">
                    Fearless Fighters XI
                  </p>
                </div>

                {currentSavedLineup.fearless?.selectedIds?.length === 11 && (
                  <CheckCircle2
                    size={22}
                    className="text-green-400"
                  />
                )}
              </div>

              <p className="mt-2 text-xs text-gray-400">
                {currentSavedLineup.fearless?.selectedIds?.length || 0}/11 players saved
              </p>
            </button>

            {/* AWAY TEAM */}
            <button
              type="button"
              onClick={() => handleTeamChange("opponent")}
              className={`rounded-xl border p-4 text-left transition ${
                activeTeam === "opponent"
                  ? "border-red-500 bg-red-500/10"
                  : "border-white/10 bg-[#08090d] hover:border-white/30"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
                    Away Team
                  </p>

                  <p className="mt-1 font-black">
                    {opponentName}
                  </p>
                </div>

                {currentSavedLineup.opponent?.selectedIds?.length === 11 && (
                  <CheckCircle2
                    size={22}
                    className="text-green-400"
                  />
                )}
              </div>

              <p className="mt-2 text-xs text-gray-400">
                {currentSavedLineup.opponent?.selectedIds?.length || 0}/11 players saved
              </p>
            </button>
          </div>

          <p className="mt-3 text-xs text-gray-500">
            अभी आप {teamName} की Playing XI एडिट कर रहे हैं।
          </p>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">

          {/* AVAILABLE PLAYERS */}
          <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Available Players
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {activeTeam === "fearless"
                    ? "Club के registered players यहाँ दिखेंगे"
                    : `${opponentName} के approved roster के खिलाड़ी यहाँ दिखेंगे`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-bold text-red-400">
                  {selectedIds.length}/11 Selected
                </span>

                <button
                  type="button"
                  onClick={() => {
                    fetchMatches();
                    fetchPlayers();
                    fetchOpponentPlayers(matchId);
                    fetchLineups();
                  }}
                  title="Refresh matches, players and Playing XI"
                  className="rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-red-500/40 hover:text-white"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>

            {/* PLAYER ERROR */}
            {activePlayersError && (
              <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} />
                  {activePlayersError}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    activeTeam === "fearless"
                      ? fetchPlayers()
                      : fetchOpponentPlayers(matchId)
                  }
                  className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* PLAYER LOADING */}
            {activePlayersLoading && (
              <p className="py-6 text-center text-sm text-gray-400">
                Players load हो रहे हैं...
              </p>
            )}

            {!activePlayersError && !activePlayersLoading && (
              <>
                {/* SEARCH AND FILTER */}
                <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search player name or jersey..."
                      className="w-full rounded-xl border border-white/10 bg-[#08090d] py-3 pl-10 pr-4 text-sm outline-none focus:border-red-500"
                    />
                  </div>

                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#08090d] px-3 py-3 text-sm outline-none focus:border-red-500"
                  >
                    {filters.map((filter) => (
                      <option key={filter} value={filter}>
                        {filter === "All" ? "All Roles" : filter}
                      </option>
                    ))}
                  </select>
                </div>

                {/* PLAYER LIST */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredPlayers.map((player) => {
                    const id = String(player.id);
                    const isSelected = selectedIds.includes(id);

                    return (
                      <button
                        type="button"
                        key={id}
                        onClick={() => togglePlayer(id)}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? "border-red-500 bg-red-500/10"
                            : "border-white/10 bg-[#0b0e14] hover:border-white/30"
                        }`}
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#202430]">
                          {player.photo ? (
                            <img
                              src={player.photo}
                              alt={player.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserRound
                              className="text-gray-400"
                              size={22}
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">
                            {player.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            #{player.jersey || "—"} · {player.role}
                          </p>
                        </div>

                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-red-500 bg-red-500 text-white"
                              : "border-gray-600 text-transparent"
                          }`}
                        >
                          <CheckCircle2 size={16} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {filteredPlayers.length === 0 && (
                  <p className="py-10 text-center text-sm text-gray-500">
                    {activePlayers.length === 0
                      ? activeTeam === "fearless"
                        ? "अभी MongoDB में कोई खिलाड़ी नहीं है। Player Management से खिलाड़ी जोड़ें।"
                        : "Opponent team की approved roster में कोई खिलाड़ी नहीं मिला। Registration approval और roster जाँचें।"
                      : "कोई खिलाड़ी नहीं मिला। Search या filter बदलकर देखें।"}
                  </p>
                )}
              </>
            )}
          </section>

          {/* RIGHT SIDE */}
          <aside className="space-y-6">

            {/* TEAM RESPONSIBILITIES */}
            <section className="rounded-2xl border border-white/10 bg-[#11141c] p-5">
              <h2 className="mb-2 text-xl font-bold">
                Team Responsibilities
              </h2>

              <p className="mb-4 text-xs text-gray-400">
                {teamName}
              </p>

              <div className="space-y-4">
                {[
                  {
                    label: "Captain",
                    value: captain,
                    setter: setCaptain,
                    icon: Crown,
                    color: "text-yellow-400",
                    placeholder: "Select Captain",
                  },
                  {
                    label: "Vice-Captain",
                    value: viceCaptain,
                    setter: setViceCaptain,
                    icon: Shield,
                    color: "text-blue-400",
                    placeholder: "Select Vice-Captain",
                  },
                  {
                    label: "Wicketkeeper",
                    value: wicketkeeper,
                    setter: setWicketkeeper,
                    icon: UserRound,
                    color: "text-green-400",
                    placeholder: "Select Wicketkeeper",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label}>
                      <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-300">
                        <Icon size={16} className={item.color} />
                        {item.label}
                      </label>

                      <select
                        value={item.value}
                        onChange={(e) => item.setter(e.target.value)}
                        disabled={selectedPlayers.length === 0}
                        className="w-full rounded-xl border border-white/10 bg-[#08090d] px-3 py-3 text-sm outline-none focus:border-red-500 disabled:opacity-50"
                      >
                        <option value="">
                          {item.placeholder}
                        </option>

                        {selectedPlayers.map((player) => (
                          <option
                            key={player.id}
                            value={String(player.id)}
                          >
                            {player.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SELECTED PLAYING XI */}
            <section className="rounded-2xl border border-white/10 bg-[#11141c] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-bold">
                  Selected Playing XI
                </h2>

                <span className="text-xs text-gray-400">
                  {selectedPlayers.length} Players
                </span>
              </div>

              {selectedPlayers.length === 0 ? (
                <p className="rounded-xl bg-[#08090d] p-5 text-center text-sm text-gray-500">
                  अभी कोई खिलाड़ी select नहीं किया गया है।
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedPlayers.map((player, index) => (
                    <div
                      key={player.id}
                      className="flex items-center gap-3 rounded-lg bg-[#08090d] px-3 py-3"
                    >
                      <span className="text-xs font-bold text-gray-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                        {player.name}
                      </span>

                      {String(player.id) === captain && (
                        <span className="text-xs font-black text-yellow-400">
                          C
                        </span>
                      )}

                      {String(player.id) === viceCaptain && (
                        <span className="text-xs font-black text-blue-400">
                          VC
                        </span>
                      )}

                      {String(player.id) === wicketkeeper && (
                        <span className="text-xs font-black text-green-400">
                          WK
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* ACTIONS */}
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={savePlayingXI}
                  disabled={
                    saving ||
                    deleting ||
                    Boolean(activePlayersError) ||
                    activePlayers.length < 11 ||
                    activePlayersLoading
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-bold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={18} />

                  {saving
                    ? "Saving..."
                    : `Save ${activeTeam === "fearless" ? "Fearless XI" : "Opponent XI"}`}
                </button>

                <button
                  type="button"
                  onClick={resetSelection}
                  disabled={saving || deleting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-gray-300 hover:bg-white/5 disabled:opacity-50"
                >
                  <RotateCcw size={16} />
                  Clear Selection
                </button>

                {(
                  currentSavedLineup.fearless?.selectedIds?.length > 0 ||
                  currentSavedLineup.opponent?.selectedIds?.length > 0
                ) && (
                  <button
                    type="button"
                    onClick={clearSavedLineup}
                    disabled={saving || deleting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    <Trash2 size={16} />

                    {deleting
                      ? "Deleting..."
                      : "Remove Both Teams' Saved XI"}
                  </button>
                )}
              </div>

              {message && (
                <p className="mt-4 rounded-xl bg-[#08090d] p-3 text-center text-sm text-gray-300">
                  {message}
                </p>
              )}

              {otherTeamSaved && (
                <p className="mt-3 text-center text-xs text-green-400">
                  <CheckCircle2
                    size={14}
                    className="mr-1 inline"
                  />
                  {otherTeamName} की Playing XI भी सेव है।
                </p>
              )}
            </section>

            {/* DATABASE STATUS */}
            <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 text-xs leading-6 text-gray-400">
              <p className="mb-1 flex items-center gap-2 font-bold text-green-400">
                <UserCheck size={15} />
                MongoDB Connected
              </p>

              दोनों टीमों की Playing XI अलग-अलग MongoDB fields में
              सेव होती हैं। एक टीम की XI सेव करने पर दूसरी टीम की
              XI सुरक्षित रहती है।
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}