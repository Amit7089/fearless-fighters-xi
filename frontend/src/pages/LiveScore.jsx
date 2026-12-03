import { useMemo, useState } from "react";
import {
  Activity,
  ArrowLeftRight,
  Check,
  CirclePause,
  CirclePlay,
  Clock3,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Trophy,
  Undo2,
  Users,
  X,
  Zap,
} from "lucide-react";

const initialMatch = {
  team: "Fearless Fighters XI",
  opponent: "Rival Cricket Club",
  format: "T20",
  innings: 1,
  score: 0,
  wickets: 0,
  legalBalls: 0,
  striker: "Batsman 01",
  nonStriker: "Batsman 02",
  bowler: "Bowler 01",
  currentOver: [],
  commentary: ["Match is ready. Start scoring."],
  paused: false,
  finished: false,
};

const runOptions = [0, 1, 2, 3, 4, 6];

function getOvers(balls) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

function getRunRate(score, balls) {
  if (!balls) return "0.00";
  return ((score / balls) * 6).toFixed(2);
}

export default function LiveScore() {
  const [match, setMatch] = useState(initialMatch);
  const [history, setHistory] = useState([]);
  const [newBatter, setNewBatter] = useState("");
  const [newBowler, setNewBowler] = useState("");
  const [activeTab, setActiveTab] = useState("scoring");
  const [showSettings, setShowSettings] = useState(false);
  const [showWicketEntry, setShowWicketEntry] = useState(false);
  const [notice, setNotice] = useState("");

  const overs = getOvers(match.legalBalls);
  const runRate = getRunRate(match.score, match.legalBalls);

  const currentOverRuns = useMemo(
    () =>
      match.currentOver.reduce((sum, ball) => sum + (ball.teamRuns || 0), 0),
    [match.currentOver]
  );

  const saveHistory = () => {
    setHistory((prev) => [...prev, match]);
  };

  const addBall = (type, runs = 0) => {
    if (match.paused || match.finished) return;

    saveHistory();

    const next = { ...match };
    let legal = true;
    let teamRuns = runs;
    let batterRuns = runs;
    let label = String(runs);
    let description = "";

    if (type === "wide") {
      legal = false;
      teamRuns = 1;
      batterRuns = 0;
      label = "Wd";
      description = "Wide ball";
    } else if (type === "noball") {
      legal = false;
      teamRuns = 1;
      batterRuns = 0;
      label = "Nb";
      description = "No ball";
    } else if (type === "bye" || type === "legbye") {
      batterRuns = 0;
      label = type === "bye" ? `B${runs}` : `Lb${runs}`;
      description = type === "bye" ? `${runs} bye(s)` : `${runs} leg bye(s)`;
    } else {
      description = runs === 0 ? "Dot ball" : `${runs} run(s)`;
    }

    next.score += teamRuns;

    if (legal) next.legalBalls += 1;

    const ballItem = {
      label,
      teamRuns,
      legal,
      type,
    };

    next.currentOver = [...next.currentOver, ballItem];

    if (runs % 2 === 1 && type !== "wide" && type !== "noball") {
      [next.striker, next.nonStriker] = [next.nonStriker, next.striker];
    }

    if (legal && next.legalBalls % 6 === 0) {
      [next.striker, next.nonStriker] = [next.nonStriker, next.striker];
      next.currentOver = [];
      description += " • Over completed";
    }

    next.commentary = [
      `${getOvers(next.legalBalls)} overs — ${description}`,
      ...next.commentary,
    ];

    setMatch(next);
    setNotice(description);
  };

  const addWicket = () => {
    if (!newBatter.trim()) {
      setNotice("Please enter the incoming batsman's name.");
      return;
    }

    if (match.paused || match.finished) return;

    saveHistory();

    const next = {
      ...match,
      wickets: Math.min(match.wickets + 1, 10),
      legalBalls: match.legalBalls + 1,
      striker: newBatter.trim(),
      currentOver: [
        ...match.currentOver,
        { label: "W", teamRuns: 0, legal: true, type: "wicket" },
      ],
      commentary: [
        `${getOvers(match.legalBalls + 1)} overs — WICKET! New batter: ${newBatter.trim()}`,
        ...match.commentary,
      ],
    };

    if (next.legalBalls % 6 === 0) {
      [next.striker, next.nonStriker] = [next.nonStriker, next.striker];
      next.currentOver = [];
    }

    setMatch(next);
    setNewBatter("");
    setShowWicketEntry(false);
    setNotice("Wicket added.");
  };

  const undoLastBall = () => {
    if (!history.length) {
      setNotice("There is no ball to undo.");
      return;
    }

    setMatch(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
    setNotice("Last action has been undone.");
  };

  const swapStrike = () => {
    setMatch((prev) => ({
      ...prev,
      striker: prev.nonStriker,
      nonStriker: prev.striker,
    }));
  };

  const changeBowler = () => {
    if (!newBowler.trim()) {
      setNotice("Enter the new bowler's name first.");
      return;
    }

    setMatch((prev) => ({
      ...prev,
      bowler: newBowler.trim(),
      commentary: [`Bowler changed to ${newBowler.trim()}`, ...prev.commentary],
    }));
    setNewBowler("");
    setNotice("Bowler updated.");
  };

  const resetMatch = () => {
    if (!window.confirm("Reset this demo match and clear all scoring?")) return;
    setMatch(initialMatch);
    setHistory([]);
    setNotice("Demo match has been reset.");
  };

  const updateMatchField = (field, value) => {
    setMatch((prev) => ({ ...prev, [field]: value }));
  };

  const finishInnings = () => {
    if (!window.confirm("Finish this innings?")) return;
    setMatch((prev) => ({
      ...prev,
      finished: true,
      paused: true,
      commentary: ["Innings completed.", ...prev.commentary],
    }));
  };

  const startNextInnings = () => {
    setHistory([]);
    setMatch((prev) => ({
      ...initialMatch,
      team: prev.opponent,
      opponent: prev.team,
      innings: prev.innings + 1,
      commentary: ["Second innings started.", ...prev.commentary],
    }));
    setNotice("New innings started.");
  };

  return (
    <div className="min-h-screen bg-[#080a0f] px-3 pb-28 pt-5 text-white sm:px-6 sm:pb-10 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-red-400">
              <Activity size={14} /> Match Control Room
            </div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Live Score <span className="text-red-500">Management</span>
            </h1>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Update every ball and manage your match from one place.
            </p>
          </div>

          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-gray-200 hover:bg-white/10"
          >
            <Settings2 size={17} /> Match Settings
          </button>
        </div>

        {/* Scoreboard */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1c25] via-[#11131b] to-[#240e13] p-4 shadow-2xl sm:p-7">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-red-600/10 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ${
                  match.finished
                    ? "bg-gray-700 text-gray-200"
                    : match.paused
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-red-500/15 text-red-300"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    match.finished
                      ? "bg-gray-400"
                      : match.paused
                      ? "bg-amber-400"
                      : "animate-pulse bg-red-500"
                  }`}
                />
                {match.finished ? "Completed" : match.paused ? "Paused" : "Live"}
              </span>
              <span className="text-xs text-gray-400">
                {match.format} • {match.innings === 1 ? "1st" : "2nd"} Innings
              </span>
            </div>
            <span className="text-xs text-gray-500">DEMO SCOREBOARD</span>
          </div>

          <div className="relative mt-7 grid grid-cols-1 items-center gap-5 sm:grid-cols-[1fr_auto_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Batting team
              </p>
              <h2 className="mt-2 text-xl font-black sm:text-2xl">
                {match.team}
              </h2>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter sm:text-6xl">
                  {match.score}
                </span>
                <span className="text-2xl font-bold text-gray-400">
                  / {match.wickets}
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-400">
                Overs <b className="text-white">{overs}</b>
                <span className="mx-2 text-gray-600">|</span>
                Run Rate <b className="text-white">{runRate}</b>
              </p>
            </div>

            <div className="hidden h-24 w-px bg-white/10 sm:block" />

            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Bowling team
              </p>
              <h2 className="mt-2 text-xl font-black sm:text-2xl">
                {match.opponent}
              </h2>
              <p className="mt-3 text-sm text-gray-400">
                {match.format} Match
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Current over runs:{" "}
                <b className="text-white">{currentOverRuns}</b>
              </p>
            </div>
          </div>

          <div className="relative mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                This over
              </p>
              <div className="flex flex-wrap gap-1.5">
                {match.currentOver.length ? (
                  match.currentOver.map((ball, index) => (
                    <span
                      key={index}
                      className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-black ${
                        ball.type === "wicket"
                          ? "bg-red-500 text-white"
                          : ball.type === "four" || ball.type === "six"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-white/10 text-gray-200"
                      }`}
                    >
                      {ball.label}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-500">
                    New over — no deliveries yet
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  updateMatchField("paused", !match.paused)
                }
                disabled={match.finished}
                className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-xs font-bold hover:bg-white/15 disabled:opacity-40"
              >
                {match.paused ? <CirclePlay size={16} /> : <CirclePause size={16} />}
                {match.paused ? "Resume" : "Pause"}
              </button>
              <button
                onClick={undoLastBall}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs font-bold text-gray-300 hover:bg-white/10"
              >
                <Undo2 size={16} /> Undo
              </button>
            </div>
          </div>
        </section>

        {/* Main work area */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-5">
            {/* Batters */}
            <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-bold">
                  <Users size={18} className="text-red-400" /> At the crease
                </h3>
                <button
                  onClick={swapStrike}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-gray-300 hover:bg-white/5"
                >
                  <ArrowLeftRight size={14} /> Swap strike
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[match.striker, match.nonStriker].map((name, index) => (
                  <div
                    key={index}
                    className={`rounded-xl border p-4 ${
                      index === 0
                        ? "border-red-500/30 bg-red-500/[0.07]"
                        : "border-white/10 bg-white/[0.025]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-bold">{name}</p>
                      {index === 0 && (
                        <span className="rounded-md bg-red-500/15 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-red-300">
                          Striker
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      {index === 0 ? "Facing the next delivery" : "Non-striker"}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                    Current bowler
                  </p>
                  <p className="mt-1 text-sm font-bold">{match.bowler}</p>
                </div>
                <div className="flex gap-2">
                  <input
                    value={newBowler}
                    onChange={(e) => setNewBowler(e.target.value)}
                    placeholder="New bowler name"
                    className="w-36 rounded-lg border border-white/10 bg-[#090b10] px-3 py-2 text-xs outline-none focus:border-red-500 sm:w-48"
                  />
                  <button
                    onClick={changeBowler}
                    className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/15"
                  >
                    Change
                  </button>
                </div>
              </div>
            </section>

            {/* Scoring console */}
            <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-black">
                    <Zap size={19} className="text-amber-400" /> Scoring Console
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Tap the result of the delivery
                  </p>
                </div>
                <span className="rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400">
                  {match.paused ? "Scoring paused" : "Ready to score"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {runOptions.map((run) => (
                  <button
                    key={run}
                    onClick={() => addBall("run", run)}
                    disabled={match.paused || match.finished}
                    className={`min-h-16 rounded-xl border text-2xl font-black transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 ${
                      run === 4 || run === 6
                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                        : "border-white/10 bg-[#1a1e29] text-white hover:border-red-500/40 hover:bg-red-500/10"
                    }`}
                  >
                    {run}
                    <span className="block text-[9px] font-bold uppercase tracking-widest text-gray-500">
                      {run === 0 ? "Dot" : run === 4 ? "Four" : run === 6 ? "Six" : "Run"}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  Extras
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button
                    onClick={() => addBall("wide")}
                    disabled={match.paused || match.finished}
                    className="rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-3 py-3 text-sm font-bold text-amber-200 hover:bg-amber-500/15 disabled:opacity-30"
                  >
                    Wide +1
                  </button>
                  <button
                    onClick={() => addBall("noball")}
                    disabled={match.paused || match.finished}
                    className="rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-3 py-3 text-sm font-bold text-amber-200 hover:bg-amber-500/15 disabled:opacity-30"
                  >
                    No Ball +1
                  </button>
                  <button
                    onClick={() => addBall("bye", 1)}
                    disabled={match.paused || match.finished}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-bold text-gray-200 hover:bg-white/10 disabled:opacity-30"
                  >
                    Bye +1
                  </button>
                  <button
                    onClick={() => addBall("legbye", 1)}
                    disabled={match.paused || match.finished}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-bold text-gray-200 hover:bg-white/10 disabled:opacity-30"
                  >
                    Leg Bye +1
                  </button>
                </div>
              </div>

              <button
                onClick={() => setShowWicketEntry(true)}
                disabled={match.paused || match.finished || match.wickets >= 10}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-4 font-black text-red-300 hover:bg-red-500/20 disabled:opacity-30"
              >
                <X size={18} /> WICKET
              </button>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                <button
                  onClick={undoLastBall}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-xs font-bold text-gray-300 hover:bg-white/5"
                >
                  <Undo2 size={15} /> Undo Last Ball
                </button>
                <button
                  onClick={finishInnings}
                  disabled={match.finished}
                  className="flex-1 rounded-xl bg-red-600 py-3 text-xs font-black uppercase tracking-wider hover:bg-red-500 disabled:opacity-30"
                >
                  Finish Innings
                </button>
              </div>
            </section>

            {/* Match actions */}
            {match.finished && (
              <button
                onClick={startNextInnings}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 font-bold hover:bg-emerald-500"
              >
                <Trophy size={18} /> Start Next Innings
              </button>
            )}
          </div>

          {/* Right side */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4">
              <div className="mb-4 flex gap-2">
                <button
                  onClick={() => setActiveTab("scoring")}
                  className={`flex-1 rounded-lg py-2.5 text-xs font-bold ${
                    activeTab === "scoring"
                      ? "bg-red-600 text-white"
                      : "bg-white/5 text-gray-400"
                  }`}
                >
                  Match Info
                </button>
                <button
                  onClick={() => setActiveTab("commentary")}
                  className={`flex-1 rounded-lg py-2.5 text-xs font-bold ${
                    activeTab === "commentary"
                      ? "bg-red-600 text-white"
                      : "bg-white/5 text-gray-400"
                  }`}
                >
                  Commentary
                </button>
              </div>

              {activeTab === "scoring" ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl bg-white/[0.04] p-3">
                    <span className="text-xs text-gray-400">Total score</span>
                    <b className="text-lg">{match.score}/{match.wickets}</b>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white/[0.04] p-3">
                    <span className="text-xs text-gray-400">Overs played</span>
                    <b>{overs}</b>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white/[0.04] p-3">
                    <span className="text-xs text-gray-400">Run rate</span>
                    <b>{runRate}</b>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white/[0.04] p-3">
                    <span className="text-xs text-gray-400">Wickets remaining</span>
                    <b>{10 - match.wickets}</b>
                  </div>
                  <div className="rounded-xl border border-white/10 p-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                      Match controls
                    </p>
                    <button
                      onClick={() => setShowSettings(true)}
                      className="flex w-full items-center justify-between py-2 text-sm text-gray-300"
                    >
                      Edit match details <Settings2 size={16} />
                    </button>
                    <button
                      onClick={resetMatch}
                      className="flex w-full items-center justify-between border-t border-white/10 py-3 text-sm text-red-300"
                    >
                      Reset demo match <RotateCcw size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                  {match.commentary.map((item, index) => (
                    <div
                      key={index}
                      className="border-l-2 border-red-500/60 py-1 pl-3"
                    >
                      <p className="text-[10px] font-bold text-gray-500">
                        {index === 0 ? "LATEST UPDATE" : "MATCH EVENT"}
                      </p>
                      <p className="mt-1 text-sm text-gray-300">{item}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#11141c] p-4">
              <h3 className="mb-3 flex items-center gap-2 font-bold">
                <Clock3 size={17} className="text-red-400" /> Scoring Status
              </h3>
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    match.paused ? "bg-amber-500/10" : "bg-emerald-500/10"
                  }`}
                >
                  <ShieldCheck
                    size={20}
                    className={match.paused ? "text-amber-300" : "text-emerald-300"}
                  />
                </div>
                <div>
                  <p className="text-sm font-bold">
                    {match.paused ? "Scoring is paused" : "Scoring is active"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {history.length} action(s) available to undo
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>

        {notice && (
          <div className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-white/10 bg-[#20232d] px-4 py-3 text-center text-xs font-semibold text-white shadow-2xl sm:bottom-6">
            {notice}
          </div>
        )}
      </div>

      {/* Wicket modal */}
      {showWicketEntry && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 sm:items-center">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151821] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black">Wicket Management</h3>
              <button
                onClick={() => setShowWicketEntry(false)}
                className="rounded-lg bg-white/5 p-2 text-gray-400"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mb-2 text-xs text-gray-400">
              Outgoing batter: <b className="text-white">{match.striker}</b>
            </p>
            <label className="mb-2 block text-xs font-bold text-gray-300">
              Incoming batsman name
            </label>
            <input
              autoFocus
              value={newBatter}
              onChange={(e) => setNewBatter(e.target.value)}
              placeholder="Enter incoming batsman"
              className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
            />
            <button
              onClick={addWicket}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3.5 font-bold hover:bg-red-500"
            >
              <Check size={17} /> Confirm Wicket
            </button>
          </div>
        </div>
      )}

      {/* Match settings modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 sm:items-center">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151821] p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black">Match Settings</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Update the match information
                </p>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-lg bg-white/5 p-2 text-gray-400"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-gray-400">
                  Batting team
                </span>
                <input
                  value={match.team}
                  onChange={(e) => updateMatchField("team", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-gray-400">
                  Bowling team
                </span>
                <input
                  value={match.opponent}
                  onChange={(e) => updateMatchField("opponent", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-gray-400">
                  Match format
                </span>
                <select
                  value={match.format}
                  onChange={(e) => updateMatchField("format", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                >
                  <option value="T10">T10</option>
                  <option value="T20">T20</option>
                  <option value="ODI">ODI</option>
                  <option value="Test">Test</option>
                </select>
              </label>
              <button
                onClick={() => setShowSettings(false)}
                className="w-full rounded-xl bg-red-600 py-3.5 font-bold hover:bg-red-500"
              >
                Save Match Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}