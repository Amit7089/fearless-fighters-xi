import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowLeftRight,
  Check,
  CirclePause,
  CirclePlay,
  Clock3,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Trophy,
  Users,
  X,
  Zap,
  Undo2,
  UserPlus,
  ClipboardList,
  Target,
  ChevronDown,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const CLUB_TEAM = "Fearless Fighters XI";

const RUNS = [0, 1, 2, 3, 4, 6];

const DISMISSALS = [
  "Bowled",
  "Caught",
  "Caught Behind",
  "LBW",
  "Run Out",
  "Stumped",
  "Hit Wicket",
  "Obstructing the Field",
  "Timed Out",
  "Retired Out",
  "Hit the Ball Twice",
];

const cn = (...classes) => classes.filter(Boolean).join(" ");

const oversText = (balls = 0) =>
  `${Math.floor(Number(balls || 0) / 6)}.${Number(balls || 0) % 6}`;

const runRate = (runs = 0, balls = 0) =>
  balls ? ((runs / balls) * 6).toFixed(2) : "0.00";

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed (${response.status})`);
  }

  return result.data ?? result;
}

function getId(player) {
  return String(player?._id || player?.id || "");
}

function getName(player) {
  return player?.name || player?.playerName || "";
}

function normalizePlayers(value) {
  if (!Array.isArray(value)) return [];

  return value
    .filter(Boolean)
    .map((player) => {
      if (typeof player === "string") {
        return {
          _id: player,
          name: player,
          jersey: "",
          role: "",
        };
      }

      return {
        _id: String(player._id || player.id || ""),
        name: player.name || player.playerName || "",
        jersey: player.jersey ?? "",
        role: player.role || "",
        photo: player.photo || "",
      };
    })
    .filter((player) => player._id && player.name);
}

// Saved player IDs ko complete player details se match karta hai.
function resolveSelectedPlayers(selectedPlayers, allPlayers) {
  const selected = normalizePlayers(selectedPlayers);
  const available = normalizePlayers(allPlayers);

  const playerMap = new Map(available.map((player) => [player._id, player]));

  return selected.map((player) => {
    const matched = playerMap.get(player._id);

    return matched
      ? { ...matched, ...player, name: matched.name || player.name }
      : player;
  });
}

function inningsToView(score) {
  const innings = score?.innings?.[Number(score?.currentInnings || 1) - 1];

  if (!innings) return null;

  const batsmen = innings.batsmen || [];
  const bowlers = innings.bowlers || [];

  const striker = batsmen.find((b) => b.name === innings.striker) || {
    name: innings.striker || "—",
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
  };

  const nonStriker = batsmen.find((b) => b.name === innings.nonStriker) || {
    name: innings.nonStriker || "—",
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
  };

  const bowler = bowlers.find((b) => b.name === innings.currentBowler) || {
    name: innings.currentBowler || "—",
    legalBalls: 0,
    runsConceded: 0,
    wickets: 0,
  };

  return {
    innings,
    team: innings.battingTeam,
    opponent: innings.bowlingTeam,
    score: Number(innings.score || 0),
    wickets: Number(innings.wickets || 0),
    legalBalls: Number(innings.legalBalls || 0),
    striker,
    nonStriker,
    bowler,
    currentOver: innings.currentOver || [],
    commentary: innings.commentary || [],
    finished: Boolean(innings.isCompleted) || score.status === "Completed",
  };
}

function PlayerSelect({
  label,
  value,
  onChange,
  players,
  placeholder = "Select player",
  disabled = false,
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-xs font-bold text-gray-400">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm text-white outline-none focus:border-red-500 disabled:opacity-50"
      >
        <option value="">{placeholder}</option>
        {players.map((player) => (
          <option key={player._id} value={player._id}>
            {player.name}
            {player.jersey ? ` • #${player.jersey}` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}

function StatCard({ label, value, small }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 font-black text-white",
          small ? "text-lg" : "text-2xl",
        )}
      >
        {value}
      </p>
    </div>
  );
}

export default function LiveScore() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [liveScore, setLiveScore] = useState(null);

  const [clubPlayers, setClubPlayers] = useState([]);
  const [clubXI, setClubXI] = useState([]);
  const [opponentXI, setOpponentXI] = useState([]);
  const [approvedOpponent, setApprovedOpponent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [showSettings, setShowSettings] = useState(false);
  const [showWicketEntry, setShowWicketEntry] = useState(false);
  const [showNextBowler, setShowNextBowler] = useState(false);
  const [showNextInnings, setShowNextInnings] = useState(false);

  const [activeTab, setActiveTab] = useState("scoring");

  const [setup, setSetup] = useState({
    battingSide: "fearless",
    strikerId: "",
    nonStrikerId: "",
    bowlerId: "",
  });

  const [wicket, setWicket] = useState({
    dismissedBatter: "striker",
    incomingBatterId: "",
    dismissalType: "Bowled",
  });

  const [nextBowlerId, setNextBowlerId] = useState("");

  const [nextInningsSetup, setNextInningsSetup] = useState({
    strikerId: "",
    nonStrikerId: "",
    bowlerId: "",
  });

  const selectedMatch = matches.find(
    (match) => String(match._id || match.id) === selectedMatchId,
  );

  const view = useMemo(() => inningsToView(liveScore), [liveScore]);

  const isLive = liveScore?.status === "Live";
  const isPaused = liveScore?.status === "Paused";

  const overs = oversText(view?.legalBalls || 0);
  const rr = runRate(view?.score || 0, view?.legalBalls || 0);

  const opponentTeamName =
    approvedOpponent?.teamName || selectedMatch?.opponent || "Opponent";

  const currentInnings = view?.innings;
  const isOpponentBatting = view?.team === opponentTeamName;

  const battingPlayers = isOpponentBatting ? opponentXI : clubXI;
  const bowlingPlayers = isOpponentBatting ? clubXI : opponentXI;

  const selectedBattingPlayers = useMemo(() => {
    const battedNames = new Set(
      (currentInnings?.batsmen || []).map((batter) => batter.name),
    );

    return battingPlayers.filter(
      (player) =>
        player.name !== view?.striker?.name &&
        player.name !== view?.nonStriker?.name &&
        !battedNames.has(player.name),
    );
  }, [battingPlayers, currentInnings, view]);

  const loadScore = useCallback(async (matchId, quiet = false) => {
    if (!matchId) {
      setLiveScore(null);
      return null;
    }

    if (!quiet) setLoading(true);

    try {
      const data = await apiRequest(
        `/api/live-score/${encodeURIComponent(matchId)}`,
      );

      setLiveScore(data);
      setError("");
      return data;
    } catch (err) {
      if (/not found/i.test(err.message)) {
        setLiveScore(null);
        setError("");
        return null;
      }

      setError(err.message);
      return null;
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  const loadMatchData = useCallback(
    async (matchId) => {
      if (!matchId) return;

      setLoadingPlayers(true);

      try {
        const [playersResult, xiResult, rosterResult] =
          await Promise.allSettled([
            apiRequest("/api/players"),
            apiRequest(`/api/playing-xi/${encodeURIComponent(matchId)}`),
            apiRequest(
              `/api/opponent-teams/roster/${encodeURIComponent(matchId)}`,
            ),
          ]);

        // ----------------------------------
        // 1. Fearless Fighters complete squad
        // ----------------------------------

        let allClubPlayers = [];

        if (playersResult.status === "fulfilled") {
          const response = playersResult.value;

          const playerList = Array.isArray(response)
            ? response
            : response?.players ||
              response?.data?.players ||
              response?.data ||
              [];

          allClubPlayers = normalizePlayers(playerList);

          setClubPlayers(allClubPlayers);
        } else {
          console.error("Club players loading error:", playersResult.reason);
        }

        // ----------------------------------
        // 2. Saved Playing XI
        // ----------------------------------

        let lineup = null;

        if (xiResult.status === "fulfilled") {
          const response = xiResult.value;

          lineup = response?.data || response;
        } else {
          console.error("Playing XI loading error:", xiResult.reason);
        }

        // ----------------------------------
        // 3. Fearless Fighters Playing XI
        // ----------------------------------

        const savedClubPlayers = resolveSelectedPlayers(
          lineup?.selectedIds || [],
          allClubPlayers,
        );

        setClubXI(savedClubPlayers);

        // ----------------------------------
        // 4. Opponent saved Playing XI
        // ----------------------------------

        const savedOpponentPlayers = normalizePlayers(
          lineup?.opponentSelectedIds || [],
        );

        // ----------------------------------
        // 5. Approved opponent roster
        // ----------------------------------

        let approvedPlayers = [];

        if (rosterResult.status === "fulfilled") {
          const response = rosterResult.value;

          const roster = response?.data || response;

          approvedPlayers = normalizePlayers(roster?.players || []);

          setApprovedOpponent({
            teamName: roster?.teamName || selectedMatch?.opponent || "Opponent",

            captain: roster?.captain || "",
            viceCaptain: roster?.viceCaptain || "",
            wicketkeeper: roster?.wicketkeeper || "",

            players: approvedPlayers,
          });
        } else {
          console.error("Opponent roster loading error:", rosterResult.reason);

          setApprovedOpponent(null);
        }

        // ----------------------------------
        // 6. Resolve opponent selected players
        // ----------------------------------

        const opponentSelectedIds = lineup?.opponentRosterSelectedIds || [];

        let finalOpponentXI = [];

        if (savedOpponentPlayers.length > 0) {
          finalOpponentXI = resolveSelectedPlayers(
            savedOpponentPlayers,
            approvedPlayers,
          );
        } else if (opponentSelectedIds.length > 0) {
          finalOpponentXI = resolveSelectedPlayers(
            opponentSelectedIds,
            approvedPlayers,
          );
        } else {
          // Fallback only when no saved opponent XI exists.
          finalOpponentXI = approvedPlayers;
        }

        setOpponentXI(finalOpponentXI);

        // ----------------------------------
        // 7. Debug information
        // ----------------------------------

        console.log("MATCH ID:", matchId);

        console.log(
          "Fearless Fighters XI:",
          savedClubPlayers.length,
          savedClubPlayers,
        );

        console.log(
          "Opponent Playing XI:",
          finalOpponentXI.length,
          finalOpponentXI,
        );

        console.log("Approved Opponent Roster:", approvedPlayers.length);
      } catch (error) {
        console.error("loadMatchData error:", error);
        setError(error.message || "Players load nahi ho paye.");
      } finally {
        setLoadingPlayers(false);
      }
    },
    [selectedMatch],
  );

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const result = await apiRequest("/api/matches");
        const list = Array.isArray(result) ? result : result?.matches || [];

        if (!mounted) return;

        setMatches(list);

        if (list.length) {
          const firstId = String(list[0]._id || list[0].id);
          setSelectedMatchId((current) => current || firstId);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMatchId) return;

    loadScore(selectedMatchId);
    loadMatchData(selectedMatchId);
  }, [selectedMatchId, loadScore, loadMatchData]);

  useEffect(() => {
    if (liveScore || !selectedMatchId) return;

    setSetup({
      battingSide: "fearless",
      strikerId: "",
      nonStrikerId: "",
      bowlerId: "",
    });
  }, [selectedMatchId, liveScore]);

  const perform = async (task, successMessage) => {
    try {
      setSaving(true);
      setError("");
      setNotice("");

      const data = await task();

      if (successMessage) setNotice(successMessage);
      return data;
    } catch (err) {
      setError(err.message || "Something went wrong.");
      return null;
    } finally {
      setSaving(false);
    }
  };

  const getPlayerById = (players, id) =>
    players.find((player) => player._id === id);

  const startScoring = () => {
    if (!selectedMatchId) {
      setError("Pehle match select karein.");
      return;
    }

    if (!clubXI.length || !opponentXI.length) {
      setError(
        "Dono teams ki saved Playing XI aur approved opponent roster check karein.",
      );
      return;
    }

    const batting = setup.battingSide === "fearless" ? clubXI : opponentXI;
    const bowling = setup.battingSide === "fearless" ? opponentXI : clubXI;

    const striker = getPlayerById(batting, setup.strikerId);
    const nonStriker = getPlayerById(batting, setup.nonStrikerId);
    const bowler = getPlayerById(bowling, setup.bowlerId);

    if (!striker || !nonStriker || !bowler) {
      setError("Striker, non-striker aur bowler select karein.");
      return;
    }

    if (striker._id === nonStriker._id) {
      setError("Striker aur non-striker alag hone chahiye.");
      return;
    }

    perform(async () => {
      const data = await apiRequest("/api/live-score/start", {
        method: "POST",
        body: JSON.stringify({
          matchId: selectedMatchId,
          battingSide: setup.battingSide,
          strikerId: striker._id,
          nonStrikerId: nonStriker._id,
          bowlerId: bowler._id,
        }),
      });

      setLiveScore(data);
      setShowSettings(false);
      return data;
    }, "Live scoring start ho gayi.");
  };

  const addDelivery = (type, runs = 0) => {
    if (!isLive || saving) return;

    // Custom scoring: sabhi extras par zero runs
    const extraTypes = ["wide", "noball", "bye", "legbye"];

    const deliveryRuns = extraTypes.includes(type) ? 0 : Number(runs) || 0;

    perform(async () => {
      const data = await apiRequest(
        `/api/live-score/${selectedMatchId}/delivery`,
        {
          method: "POST",
          body: JSON.stringify({
            type,
            runs: deliveryRuns,
          }),
        },
      );

      setLiveScore(data);
      return data;
    }, "Ball save ho gayi.");
  };

  const addWicket = () => {
    if (!wicket.incomingBatterId) {
      setError("Incoming batter select karein.");
      return;
    }

    const dismissedName =
      wicket.dismissedBatter === "striker"
        ? currentInnings?.striker
        : currentInnings?.nonStriker;

    const incoming = getPlayerById(battingPlayers, wicket.incomingBatterId);

    if (!incoming) {
      setError("Incoming batter valid team lineup mein nahi hai.");
      return;
    }

    perform(async () => {
      const data = await apiRequest(
        `/api/live-score/${selectedMatchId}/delivery`,
        {
          method: "POST",
          body: JSON.stringify({
            type: "wicket",
            runs: 0,
            dismissedBatter: dismissedName,
            incomingBatterId: incoming._id,
            dismissalType: wicket.dismissalType,
          }),
        },
      );

      setLiveScore(data);
      setShowWicketEntry(false);
      setWicket({
        dismissedBatter: "striker",
        incomingBatterId: "",
        dismissalType: "Bowled",
      });

      return data;
    }, "Wicket save ho gaya.");
  };

  const changeBowler = () => {
    if (!nextBowlerId) {
      setError("Next bowler select karein.");
      return;
    }

    perform(async () => {
      const data = await apiRequest(
        `/api/live-score/${selectedMatchId}/bowler`,
        {
          method: "PATCH",
          body: JSON.stringify({ bowlerId: nextBowlerId }),
        },
      );

      setLiveScore(data);
      setShowNextBowler(false);
      setNextBowlerId("");
      return data;
    }, "Next bowler select ho gaya.");
  };

  const undoLastBall = () => {
    if (!window.confirm("Kya aap last delivery undo karna chahte hain?")) {
      return;
    }

    perform(async () => {
      const data = await apiRequest(`/api/live-score/${selectedMatchId}/undo`, {
        method: "POST",
      });

      setLiveScore(data);
      return data;
    }, "Last delivery undo ho gayi.");
  };

  const changeStatus = () => {
    perform(
      async () => {
        const data = await apiRequest(
          `/api/live-score/${selectedMatchId}/status`,
          {
            method: "PATCH",
            body: JSON.stringify({
              status: isLive ? "Paused" : "Live",
            }),
          },
        );

        setLiveScore(data);
        return data;
      },
      isLive ? "Scoring pause ho gayi." : "Scoring resume ho gayi.",
    );
  };

  const finishInnings = () => {
    if (!window.confirm("Current innings finish karni hai?")) return;

    perform(async () => {
      const data = await apiRequest(
        `/api/live-score/${selectedMatchId}/finish-innings`,
        { method: "PATCH" },
      );

      setLiveScore(data);
      return data;
    }, "Innings complete ho gayi.");
  };

  const getSecondInningsTeams = () => {
    // First innings ki bowling team second innings mein batting karegi
    const firstInnings = liveScore?.innings?.[0];

    const secondBattingIds = (firstInnings?.bowlingXI || []).map(String);

    const opponentIds = new Set(opponentXI.map((player) => String(player._id)));

    const secondBattingIsOpponent = secondBattingIds.some((id) =>
      opponentIds.has(id),
    );

    return {
      batting: secondBattingIsOpponent ? opponentXI : clubXI,
      bowling: secondBattingIsOpponent ? clubXI : opponentXI,
    };
  };

  const openNextInnings = () => {
    const { batting, bowling } = getSecondInningsTeams();

    setNextInningsSetup({
      strikerId: batting[0]?._id || "",
      nonStrikerId: batting[1]?._id || "",
      bowlerId: bowling[0]?._id || "",
    });

    setShowNextInnings(true);
  };

  const startNextInnings = () => {
    const { batting, bowling } = getSecondInningsTeams();

    if (
      !getPlayerById(batting, nextInningsSetup.strikerId) ||
      !getPlayerById(batting, nextInningsSetup.nonStrikerId) ||
      !getPlayerById(bowling, nextInningsSetup.bowlerId)
    ) {
      setError("Second innings ke teeno players select karein.");
      return;
    }

    if (nextInningsSetup.strikerId === nextInningsSetup.nonStrikerId) {
      setError("Striker aur non-striker alag hone chahiye.");
      return;
    }

    perform(async () => {
      const data = await apiRequest(
        `/api/live-score/${selectedMatchId}/next-innings`,
        {
          method: "POST",
          body: JSON.stringify(nextInningsSetup),
        },
      );

      setLiveScore(data);
      setShowNextInnings(false);
      return data;
    }, "Second innings start ho gayi.");
  };
const completeMatch = () => {
  if (!window.confirm("Match completed mark karna hai?")) return;

  perform(async () => {
    const data = await apiRequest(
      `/api/live-score/${selectedMatchId}/complete`,
      { method: "PATCH" }
    );

    setLiveScore(data);

    // Match Result Page par redirect
    navigate(`/match-result/${selectedMatchId}`);

    return data;
  }, "Match complete ho gaya.");
};

  const refreshScore = () =>
    perform(async () => {
      await loadScore(selectedMatchId, true);
      await loadMatchData(selectedMatchId);
    }, "Latest score load ho gaya.");

  // Over complete hone par bowler selection popup.
  useEffect(() => {
    if (
      !view ||
      !isLive ||
      view.finished ||
      view.legalBalls === 0 ||
      view.legalBalls % 6 !== 0 ||
      view.innings?.currentBowler
    ) {
      return;
    }

    setNextBowlerId("");
    setShowNextBowler(true);
  }, [view, isLive]);

  const currentOver = view?.currentOver || [];
  const inningsData = view?.innings;
  const batsmen = inningsData?.batsmen || [];
  const bowlers = inningsData?.bowlers || [];
  const extras = inningsData?.extras || {};
  const fallOfWickets = inningsData?.fallOfWickets || [];

  const currentOverRuns = (inningsData?.balls || [])
    .filter((ball) => ball.over === Math.floor((view?.legalBalls || 0) / 6))
    .reduce((sum, ball) => sum + Number(ball.totalRuns || 0), 0);

  // Second innings target and required run rate
  const firstInningsScore = Number(liveScore?.innings?.[0]?.score || 0);

  const targetRuns = firstInningsScore + 1;

  const runsRequired = Math.max(0, targetRuns - Number(view?.score || 0));

  const matchFormat = String(
    liveScore?.format || selectedMatch?.format || "T10",
  ).toUpperCase();

  const formatOvers =
    Number(matchFormat.match(/T(\d+)/)?.[1]) ||
    (matchFormat.includes("ODI") ? 50 : 10);

  const totalOvers = Number(
    selectedMatch?.overs || liveScore?.totalOvers || formatOvers,
  );

  const ballsRemaining = Math.max(
    0,
    totalOvers * 6 - Number(view?.legalBalls || 0),
  );

  const requiredRunRate =
    runsRequired === 0
      ? "0.00"
      : ballsRemaining > 0
        ? ((runsRequired * 6) / ballsRemaining).toFixed(2)
        : "—";

  const noMatches = !loading && matches.length === 0;

  const tabs = [
    { id: "scoring", label: "Scoring", icon: Zap },
    { id: "batting", label: "Batting", icon: Users },
    { id: "bowling", label: "Bowling", icon: Target },
    { id: "extras", label: "Extras", icon: ClipboardList },
    { id: "wickets", label: "Wickets", icon: Trophy },
    { id: "commentary", label: "Commentary", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#080a0f] px-3 pb-28 pt-4 text-white sm:px-6 sm:pb-10 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-red-400">
              <Activity size={14} /> Fearless Fighters XI
            </p>
            <h1 className="text-2xl font-black sm:text-3xl">
              Live Score <span className="text-red-500">Control Room</span>
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              Mobile-first match scoring and scorecard management
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={refreshScore}
              disabled={saving || loading}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-xs font-bold hover:bg-white/10 disabled:opacity-40"
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <button
              onClick={() => setShowSettings(true)}
              disabled={Boolean(liveScore)}
              className="flex items-center gap-2 rounded-xl bg-red-600 px-3 py-3 text-xs font-bold hover:bg-red-500 disabled:opacity-40"
            >
              <Settings2 size={15} /> Settings
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {notice && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-200">
            {notice}
            <button onClick={() => setNotice("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <section className="mb-5 flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#11141c] p-3 sm:flex-row sm:items-center">
          <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
            Select fixture
          </label>
          <select
            value={selectedMatchId}
            onChange={(event) => setSelectedMatchId(event.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
          >
            <option value="">Choose match</option>
            {matches.map((match) => (
              <option key={match._id || match.id} value={match._id || match.id}>
                {CLUB_TEAM} vs {match.opponent || match.title || "Opponent"}
                {" · "}
                {match.format || "T20"}
              </option>
            ))}
          </select>
          {liveScore && (
            <span className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300">
              Saved score loaded
            </span>
          )}
        </section>

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#11141c] p-10 text-center text-sm text-gray-400">
            Loading match and saved score...
          </div>
        ) : noMatches ? (
          <div className="rounded-2xl border border-white/10 bg-[#11141c] p-10 text-center">
            <Trophy className="mx-auto mb-3 text-red-400" size={32} />
            <h2 className="text-lg font-black">No match found</h2>
            <p className="mt-2 text-sm text-gray-500">
              Matches page se pehle fixture create karein.
            </p>
          </div>
        ) : !liveScore ? (
          <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#1b1d27] to-[#240e13] p-5 sm:p-8">
            <p className="text-xs font-black uppercase tracking-widest text-amber-300">
              Match not started
            </p>
            <h2 className="mt-2 text-2xl font-black">
              {CLUB_TEAM} vs {selectedMatch?.opponent || "Opponent"}
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Dono teams ki Playing XI aur opponent approval load hone ke baad
              scoring start karein.
            </p>
            <button
              onClick={() => setShowSettings(true)}
              className="mt-5 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-black hover:bg-red-500"
            >
              Configure Opening Players
            </button>
          </section>
        ) : view ? (
          <>
            {/* Main scoreboard */}
            <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1c1e28] via-[#11131b] to-[#260d13] p-4 shadow-2xl sm:p-7">
              <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-red-600/10 blur-3xl" />

              <div className="relative flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest",
                      liveScore.status === "Completed"
                        ? "bg-gray-700 text-gray-200"
                        : isPaused
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-red-500/15 text-red-300",
                    )}
                  >
                    {liveScore.status}
                  </span>
                  <span className="text-xs text-gray-400">
                    {liveScore.format || selectedMatch?.format || "Match"} ·
                    Innings {liveScore.currentInnings}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-300">
                  DATABASE SCORE
                </span>
              </div>

              <div className="relative mt-6 grid grid-cols-1 gap-5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Batting team
                  </p>
                  <h2 className="mt-1 text-lg font-black sm:text-2xl">
                    {view.team}
                  </h2>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-6xl font-black tracking-tighter">
                      {view.score}
                    </span>
                    <span className="text-2xl font-bold text-gray-400">
                      / {view.wickets}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-400">
                    Overs <b className="text-white">{overs}</b>
                    <span className="mx-2">·</span>
                    RR <b className="text-white">{rr}</b>
                  </p>
                </div>

                <div className="hidden h-24 w-px bg-white/10 sm:block" />

                <div className="sm:text-right">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Bowling team
                  </p>
                  <h2 className="mt-1 text-lg font-black sm:text-2xl">
                    {view.opponent}
                  </h2>
                  <p className="mt-3 text-sm text-gray-400">
                    Current over runs:{" "}
                    <b className="text-white">{currentOverRuns}</b>
                  </p>
                </div>
              </div>

              {/* Second innings target and required run rate */}
              {Number(liveScore?.currentInnings) === 2 && (
                <div className="relative mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Target
                    </p>
                    <p className="mt-2 text-3xl font-black text-white">
                      {targetRuns}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {runsRequired} runs required
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Required Run Rate
                    </p>
                    <p className="mt-2 text-3xl font-black text-white">
                      {requiredRunRate}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {ballsRemaining} balls remaining
                    </p>
                  </div>
                </div>
              )}

              <div className="relative mt-6 border-t border-white/10 pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                    Current over
                  </p>
                  <p className="text-xs text-gray-400">{overs} overs</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentOver.length ? (
                    currentOver.map((ball, index) => (
                      <span
                        key={`${index}-${ball}`}
                        className={cn(
                          "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-black",
                          ball === "W"
                            ? "bg-red-600 text-white"
                            : ["4", "6"].includes(String(ball))
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-white/10 text-white",
                        )}
                      >
                        {ball}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-500">
                      New over — no deliveries yet
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Quick stats */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <StatCard label="Run Rate" value={rr} />
              <StatCard label="Overs" value={overs} />
              <StatCard label="Wickets left" value={10 - view.wickets} />
              <StatCard
                label="Current Bowler"
                value={view.bowler.name || "—"}
                small
              />
            </div>

            {/* Player at crease */}
            <section className="mt-4 rounded-2xl border border-white/10 bg-[#11141c] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-black">At the crease</h3>
                <span className="text-[10px] font-bold uppercase text-gray-500">
                  Batting figures
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[view.striker, view.nonStriker].map((batter, index) => (
                  <div
                    key={`${batter.name}-${index}`}
                    className={cn(
                      "rounded-xl border p-3",
                      index === 0
                        ? "border-red-500/30 bg-red-500/[0.07]"
                        : "border-white/10 bg-white/[0.03]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold">
                        {batter.name}
                      </p>
                      {index === 0 && (
                        <span className="rounded-md bg-red-500/15 px-2 py-1 text-[9px] font-black text-red-300">
                          STRIKER
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-2xl font-black">
                      {batter.runs || 0}
                      <span className="ml-2 text-xs font-medium text-gray-500">
                        ({batter.balls || 0} balls)
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      4s {batter.fours || 0} · 6s {batter.sixes || 0}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl bg-white/[0.04] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-gray-500">
                      Current bowler
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {view.bowler.name || "Awaiting bowler"}
                    </p>
                  </div>
                  <p className="text-xs text-gray-400">
                    {oversText(view.bowler.legalBalls || 0)} overs ·{" "}
                    {view.bowler.runsConceded || 0} runs ·{" "}
                    {view.bowler.wickets || 0} wickets
                  </p>
                </div>
              </div>
            </section>

            {/* Tabs */}
            <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-[11px] font-bold",
                      activeTab === tab.id
                        ? "bg-red-600 text-white"
                        : "border border-white/10 bg-[#11141c] text-gray-400",
                    )}
                  >
                    <Icon size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Scoring tab */}
            {activeTab === "scoring" && (
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="flex items-center gap-2 text-lg font-black">
                        <Zap className="text-amber-400" size={19} />
                        Scoring Console
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Tap the result of each delivery
                      </p>
                    </div>
                    <span className="rounded-lg bg-white/5 px-2 py-1.5 text-[10px] font-bold text-gray-400">
                      {isPaused ? "PAUSED" : isLive ? "LIVE" : "LOCKED"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {RUNS.map((run) => (
                      <button
                        key={run}
                        onClick={() => addDelivery("run", run)}
                        disabled={!isLive || saving}
                        className={cn(
                          "min-h-[68px] rounded-xl border text-2xl font-black active:scale-95 disabled:opacity-30",
                          run === 4 || run === 6
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-white/10 bg-[#1a1e29] text-white",
                        )}
                      >
                        {run}
                        <span className="block text-[9px] font-bold uppercase tracking-widest text-gray-500">
                          {run === 0
                            ? "Dot"
                            : run === 4
                              ? "Four"
                              : run === 6
                                ? "Six"
                                : "Run"}
                        </span>
                      </button>
                    ))}
                  </div>

                  <p className="mb-2 mt-5 text-[10px] font-black uppercase tracking-widest text-gray-500">
                    Extras
                  </p>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      ["wide", "Wide (0 Run)"],
                      ["noball", "No Ball (0 Run)"],
                      ["bye", "Bye (0 Run)"],
                      ["legbye", "Leg Bye (0 Run)"],
                    ].map(([type, label]) => (
                      <button
                        key={type}
                        onClick={() => addDelivery(type, 0)}
                        disabled={!isLive || saving}
                        className="rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-3 py-3 text-xs font-bold text-amber-200 disabled:opacity-30"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setWicket({
                        dismissedBatter: "striker",
                        incomingBatterId: "",
                        dismissalType: "Bowled",
                      });
                      setShowWicketEntry(true);
                    }}
                    disabled={!isLive || saving || view.wickets >= 10}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-4 font-black text-red-300 disabled:opacity-30"
                  >
                    <X size={18} /> WICKET
                  </button>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      onClick={undoLastBall}
                      disabled={
                        !isLive || saving || !(inningsData?.balls || []).length
                      }
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-bold disabled:opacity-30"
                    >
                      <Undo2 size={15} /> Undo Last Ball
                    </button>
                    <button
                      onClick={changeStatus}
                      disabled={saving || liveScore.status === "Completed"}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-bold disabled:opacity-30"
                    >
                      {isLive ? (
                        <CirclePause size={15} />
                      ) : (
                        <CirclePlay size={15} />
                      )}
                      {isLive ? "Pause" : "Resume"}
                    </button>
                  </div>

                  <button
                    onClick={finishInnings}
                    disabled={!isLive || saving}
                    className="mt-3 w-full rounded-xl bg-red-600 py-3.5 text-xs font-black uppercase tracking-wider disabled:opacity-30"
                  >
                    Finish Innings
                  </button>

                  {view.finished && liveScore.currentInnings < 2 && (
                    <button
                      onClick={openNextInnings}
                      disabled={saving}
                      className="mt-3 w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-black"
                    >
                      <Trophy className="mr-2 inline" size={16} />
                      Start Second Innings
                    </button>
                  )}

                  {view.finished && liveScore.currentInnings === 2 && (
                    <button
                      onClick={completeMatch}
                      disabled={saving || liveScore.status === "Completed"}
                      className="mt-3 w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-black disabled:opacity-30"
                    >
                      Complete Match
                    </button>
                  )}
                </section>

                <aside className="space-y-4">
                  <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4">
                    <h3 className="mb-3 font-black">Match Summary</h3>
                    <div className="space-y-2">
                      <StatCard
                        label="Total Score"
                        value={`${view.score}/${view.wickets}`}
                      />
                      <StatCard label="Overs" value={overs} small />
                      <StatCard label="Run Rate" value={rr} small />
                      <StatCard
                        label="Wickets Remaining"
                        value={10 - view.wickets}
                        small
                      />
                    </div>
                  </section>

                  <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4">
                    <h3 className="mb-3 flex items-center gap-2 font-black">
                      <ShieldCheck size={17} className="text-emerald-400" />
                      Scoring Status
                    </h3>
                    <p className="text-sm font-bold">
                      {liveScore.status === "Completed"
                        ? "Match completed"
                        : isPaused
                          ? "Scoring is paused"
                          : "Scoring is active"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Successful deliveries are saved to the database.
                    </p>
                  </section>
                </aside>
              </div>
            )}

            {/* Batting scorecard */}
            {activeTab === "batting" && (
              <section className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
                <div className="border-b border-white/10 p-4">
                  <h3 className="font-black">Batting Scorecard</h3>
                  <p className="mt-1 text-xs text-gray-500">{view.team}</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead className="bg-white/[0.04] text-gray-500">
                      <tr>
                        <th className="p-3">Batter</th>
                        <th className="p-3 text-right">R</th>
                        <th className="p-3 text-right">B</th>
                        <th className="p-3 text-right">4s</th>
                        <th className="p-3 text-right">6s</th>
                        <th className="p-3 text-right">SR</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batsmen.map((batter, index) => (
                        <tr
                          key={`${batter.name}-${index}`}
                          className="border-t border-white/5"
                        >
                          <td className="p-3 font-bold text-white">
                            {batter.name}
                            {batter.name === view.striker.name && (
                              <span className="ml-2 text-red-400">*</span>
                            )}
                            {batter.name === view.nonStriker.name && (
                              <span className="ml-2 text-gray-500">*</span>
                            )}
                          </td>
                          <td className="p-3 text-right font-black">
                            {batter.runs || 0}
                          </td>
                          <td className="p-3 text-right text-gray-300">
                            {batter.balls || 0}
                          </td>
                          <td className="p-3 text-right text-gray-300">
                            {batter.fours || 0}
                          </td>
                          <td className="p-3 text-right text-gray-300">
                            {batter.sixes || 0}
                          </td>
                          <td className="p-3 text-right text-gray-300">
                            {batter.balls
                              ? ((batter.runs / batter.balls) * 100).toFixed(1)
                              : "0.0"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-white/10 p-4 text-xs text-gray-400">
                  Total:{" "}
                  <b className="text-white">
                    {view.score}/{view.wickets}
                  </b>
                  <span className="mx-2">·</span>
                  Overs: <b className="text-white">{overs}</b>
                </div>
              </section>
            )}

            {/* Bowling scorecard */}
            {activeTab === "bowling" && (
              <section className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
                <div className="border-b border-white/10 p-4">
                  <h3 className="font-black">Bowling Scorecard</h3>
                  <p className="mt-1 text-xs text-gray-500">{view.opponent}</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead className="bg-white/[0.04] text-gray-500">
                      <tr>
                        <th className="p-3">Bowler</th>
                        <th className="p-3 text-right">O</th>
                        <th className="p-3 text-right">R</th>
                        <th className="p-3 text-right">W</th>
                        <th className="p-3 text-right">Econ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bowlers.map((bowler, index) => (
                        <tr
                          key={`${bowler.name}-${index}`}
                          className="border-t border-white/5"
                        >
                          <td className="p-3 font-bold">{bowler.name}</td>
                          <td className="p-3 text-right">
                            {oversText(bowler.legalBalls || 0)}
                          </td>
                          <td className="p-3 text-right">
                            {bowler.runsConceded || 0}
                          </td>
                          <td className="p-3 text-right">
                            {bowler.wickets || 0}
                          </td>
                          <td className="p-3 text-right">
                            {bowler.legalBalls
                              ? (
                                  (bowler.runsConceded * 6) /
                                  bowler.legalBalls
                                ).toFixed(2)
                              : "0.00"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Extras */}
            {activeTab === "extras" && (
              <section className="mt-4 rounded-2xl border border-white/10 bg-[#11141c] p-4">
                <h3 className="mb-4 font-black">Extras Summary</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {Object.entries(extras).map(([key, value]) => (
                    <StatCard
                      key={key}
                      label={key}
                      value={Number(value || 0)}
                      small
                    />
                  ))}
                  <StatCard
                    label="Total Extras"
                    value={Object.values(extras).reduce(
                      (sum, value) => sum + Number(value || 0),
                      0,
                    )}
                  />
                </div>
                {!Object.keys(extras).length && (
                  <p className="text-sm text-gray-500">
                    Extras data abhi available nahi hai.
                  </p>
                )}
              </section>
            )}

            {/* Fall of wickets */}
            {activeTab === "wickets" && (
              <section className="mt-4 rounded-2xl border border-white/10 bg-[#11141c] p-4">
                <h3 className="mb-4 font-black">Fall of Wickets</h3>
                {fallOfWickets.length ? (
                  <div className="space-y-2">
                    {fallOfWickets.map((item, index) => (
                      <div
                        key={`${index}-${item.score}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.04] p-3"
                      >
                        <div>
                          <p className="text-sm font-bold">
                            {item.player ||
                              item.batter ||
                              `Wicket ${index + 1}`}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.over || item.overs || ""}
                          </p>
                        </div>
                        <span className="font-black text-red-300">
                          {item.score ?? "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    Abhi koi wicket nahi gira.
                  </p>
                )}
              </section>
            )}

            {/* Commentary */}
            {activeTab === "commentary" && (
              <section className="mt-4 rounded-2xl border border-white/10 bg-[#11141c] p-4">
                <h3 className="mb-4 font-black">Live Commentary</h3>
                {view.commentary.length ? (
                  <div className="space-y-3">
                    {view.commentary.map((item, index) => (
                      <div
                        key={`${index}-${item}`}
                        className="border-l-2 border-red-500/60 py-1 pl-3"
                      >
                        <p className="text-[10px] font-bold uppercase text-gray-500">
                          {index === 0 ? "Latest update" : "Match event"}
                        </p>
                        <p className="mt-1 text-sm text-gray-300">{item}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    Commentary abhi available nahi hai.
                  </p>
                )}
              </section>
            )}
          </>
        ) : null}

        {saving && (
          <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-white/10 bg-[#20232d] px-4 py-3 text-xs font-bold shadow-2xl">
            Saving score...
          </div>
        )}
      </div>

      {/* Wicket modal */}
      {showWicketEntry && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#151821] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black">Wicket Management</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Dismissal and incoming batter
                </p>
              </div>
              <button
                onClick={() => setShowWicketEntry(false)}
                className="rounded-lg bg-white/5 p-2"
              >
                <X size={18} />
              </button>
            </div>

            <label className="mb-4 block">
              <span className="mb-2 block text-xs font-bold text-gray-400">
                Dismissed batter
              </span>
              <select
                value={wicket.dismissedBatter}
                onChange={(event) =>
                  setWicket((old) => ({
                    ...old,
                    dismissedBatter: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm"
              >
                <option value="striker">{view?.striker.name} (Striker)</option>
                <option value="nonStriker">
                  {view?.nonStriker.name} (Non-striker)
                </option>
              </select>
            </label>

            <label className="mb-4 block">
              <span className="mb-2 block text-xs font-bold text-gray-400">
                Dismissal type
              </span>
              <select
                value={wicket.dismissalType}
                onChange={(event) =>
                  setWicket((old) => ({
                    ...old,
                    dismissalType: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm"
              >
                {DISMISSALS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <PlayerSelect
              label="Incoming batter"
              value={wicket.incomingBatterId}
              onChange={(value) =>
                setWicket((old) => ({
                  ...old,
                  incomingBatterId: value,
                }))
              }
              players={selectedBattingPlayers}
              placeholder="Select incoming batter"
            />

            <button
              onClick={addWicket}
              disabled={saving || !wicket.incomingBatterId}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3.5 font-black disabled:opacity-40"
            >
              <Check size={17} /> Confirm Wicket
            </button>
          </div>
        </div>
      )}

      {/* Next bowler modal */}
      {showNextBowler && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 sm:items-center">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151821] p-5 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-amber-500/10 p-3 text-amber-300">
                <Target size={22} />
              </div>
              <div>
                <h3 className="text-lg font-black">Next Over</h3>
                <p className="text-xs text-gray-500">Select the next bowler</p>
              </div>
            </div>

            <PlayerSelect
              label="Next bowler"
              value={nextBowlerId}
              onChange={setNextBowlerId}
              players={bowlingPlayers.filter(
                (player) => player.name !== inningsData?.previousBowler,
              )}
              placeholder="Select next bowler"
            />

            <button
              onClick={changeBowler}
              disabled={saving || !nextBowlerId}
              className="mt-4 w-full rounded-xl bg-red-600 py-3.5 font-black disabled:opacity-40"
            >
              Confirm Bowler
            </button>
          </div>
        </div>
      )}

      {/* Second innings modal */}
      {showNextInnings && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#151821] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black">Second Innings Setup</h3>
              <button
                onClick={() => setShowNextInnings(false)}
                className="rounded-lg bg-white/5 p-2"
              >
                <X size={18} />
              </button>
            </div>

            {(() => {
              const { batting, bowling } = getSecondInningsTeams();
              return (
                <div className="space-y-4">
                  <PlayerSelect
                    label="Opening striker"
                    value={nextInningsSetup.strikerId}
                    onChange={(value) =>
                      setNextInningsSetup((old) => ({
                        ...old,
                        strikerId: value,
                      }))
                    }
                    players={batting}
                  />
                  <PlayerSelect
                    label="Opening non-striker"
                    value={nextInningsSetup.nonStrikerId}
                    onChange={(value) =>
                      setNextInningsSetup((old) => ({
                        ...old,
                        nonStrikerId: value,
                      }))
                    }
                    players={batting.filter(
                      (player) => player._id !== nextInningsSetup.strikerId,
                    )}
                  />
                  <PlayerSelect
                    label="Opening bowler"
                    value={nextInningsSetup.bowlerId}
                    onChange={(value) =>
                      setNextInningsSetup((old) => ({
                        ...old,
                        bowlerId: value,
                      }))
                    }
                    players={bowling}
                  />
                  <button
                    onClick={startNextInnings}
                    disabled={saving}
                    className="w-full rounded-xl bg-emerald-600 py-3.5 font-black disabled:opacity-40"
                  >
                    Start Second Innings
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Match settings modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/80 p-3 sm:items-center">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#151821] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black">Opening Setup</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Select the first innings players
                </p>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-lg bg-white/5 p-2"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-gray-400">
                  Batting team
                </span>
                <select
                  value={setup.battingSide}
                  onChange={(event) =>
                    setSetup({
                      battingSide: event.target.value,
                      strikerId: "",
                      nonStrikerId: "",
                      bowlerId: "",
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm"
                >
                  <option value="fearless">{CLUB_TEAM}</option>
                  <option value="opponent">{opponentTeamName}</option>
                </select>
              </label>

              {loadingPlayers ? (
                <p className="text-sm text-gray-400">Loading players...</p>
              ) : (
                <>
                  <PlayerSelect
                    label="Opening striker"
                    value={setup.strikerId}
                    onChange={(value) =>
                      setSetup((old) => ({
                        ...old,
                        strikerId: value,
                      }))
                    }
                    players={
                      setup.battingSide === "fearless" ? clubXI : opponentXI
                    }
                  />
                  <PlayerSelect
                    label="Opening non-striker"
                    value={setup.nonStrikerId}
                    onChange={(value) =>
                      setSetup((old) => ({
                        ...old,
                        nonStrikerId: value,
                      }))
                    }
                    players={(setup.battingSide === "fearless"
                      ? clubXI
                      : opponentXI
                    ).filter((player) => player._id !== setup.strikerId)}
                  />
                  <PlayerSelect
                    label="Opening bowler"
                    value={setup.bowlerId}
                    onChange={(value) =>
                      setSetup((old) => ({
                        ...old,
                        bowlerId: value,
                      }))
                    }
                    players={
                      setup.battingSide === "fearless" ? opponentXI : clubXI
                    }
                  />
                </>
              )}

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-gray-400">
                Club Playing XI: {clubXI.length} players
                <br />
                Opponent Playing XI: {opponentXI.length} players
                <br />
                Registered club players: {clubPlayers.length}
              </div>

              <button
                onClick={startScoring}
                disabled={
                  saving ||
                  loadingPlayers ||
                  clubXI.length !== 11 ||
                  opponentXI.length !== 11
                }
                className="w-full rounded-xl bg-red-600 py-3.5 font-black disabled:opacity-40"
              >
                {saving ? "Starting..." : "Start Live Scoring"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
