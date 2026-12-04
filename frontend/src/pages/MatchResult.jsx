
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Trophy, RefreshCw, AlertCircle } from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const oversText = (balls = 0) => {
  const total = Number(balls || 0);
  return `${Math.floor(total / 6)}.${total % 6}`;
};

const getRunRate = (runs, balls) =>
  balls
    ? ((Number(runs || 0) * 6) / Number(balls)).toFixed(2)
    : "0.00";

// ==========================================
// SCORE TABLE
// ==========================================

function ScoreTable({ innings }) {
  const batsmen = innings.batsmen || [];
  const bowlers = innings.bowlers || [];
  const extras = innings.extras || {};

  const totalExtras = Object.values(extras).reduce(
    (sum, value) => sum + Number(value || 0),
    0
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">

      {/* Header */}
      <div className="border-b border-white/10 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black">
              {innings.battingTeam}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Batting Scorecard
            </p>
          </div>

          <div className="text-right">
            <p className="text-3xl font-black">
              {innings.score || 0}/{innings.wickets || 0}
            </p>

            <p className="text-xs text-gray-400">
              {oversText(innings.legalBalls)} Overs
            </p>
          </div>
        </div>
      </div>

      {/* Batting */}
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
            {batsmen.length ? (
              batsmen.map((batter, index) => (
                <tr
                  key={`${batter.name}-${index}`}
                  className="border-t border-white/5"
                >
                  <td className="p-3 font-bold text-white">
                    {batter.name}
                    {batter.isOut && (
                      <span className="ml-2 text-red-400">
                        Out
                      </span>
                    )}
                  </td>

                  <td className="p-3 text-right font-black">
                    {batter.runs || 0}
                  </td>

                  <td className="p-3 text-right">
                    {batter.balls || 0}
                  </td>

                  <td className="p-3 text-right">
                    {batter.fours || 0}
                  </td>

                  <td className="p-3 text-right">
                    {batter.sixes || 0}
                  </td>

                  <td className="p-3 text-right">
                    {batter.balls
                      ? (
                          (Number(batter.runs || 0) /
                            Number(batter.balls)) *
                          100
                        ).toFixed(1)
                      : "0.0"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="p-4 text-center text-gray-500"
                >
                  Batting details available nahi hain.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Extras */}
      <div className="border-t border-white/10 p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
          Extras
        </p>

        <div className="flex flex-wrap gap-3 text-xs text-gray-300">
          {Object.entries(extras).map(([key, value]) => (
            <span key={key}>
              {key}: <b className="text-white">{value || 0}</b>
            </span>
          ))}

          <span>
            Total Extras: <b className="text-white">{totalExtras}</b>
          </span>
        </div>
      </div>

      {/* Bowling */}
      <div className="border-t border-white/10 p-4">
        <h3 className="mb-3 text-sm font-black">
          Bowling Scorecard
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[450px] text-left text-xs">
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
              {bowlers.length ? (
                bowlers.map((bowler, index) => (
                  <tr
                    key={`${bowler.name}-${index}`}
                    className="border-t border-white/5"
                  >
                    <td className="p-3 font-bold">
                      {bowler.name}
                    </td>

                    <td className="p-3 text-right">
                      {oversText(bowler.legalBalls)}
                    </td>

                    <td className="p-3 text-right">
                      {bowler.runsConceded || 0}
                    </td>

                    <td className="p-3 text-right">
                      {bowler.wickets || 0}
                    </td>

                    <td className="p-3 text-right">
                      {getRunRate(
                        bowler.runsConceded,
                        bowler.legalBalls
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="p-4 text-center text-gray-500"
                  >
                    Bowling details available nahi hain.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fall of wickets */}
      {!!innings.fallOfWickets?.length && (
        <div className="border-t border-white/10 p-4">
          <h3 className="mb-3 text-sm font-black">
            Fall of Wickets
          </h3>

          <div className="flex flex-wrap gap-2">
            {innings.fallOfWickets.map((item, index) => (
              <span
                key={index}
                className="rounded-lg bg-white/[0.05] px-3 py-2 text-xs text-gray-300"
              >
                {item.player ||
                  item.batter ||
                  `Wicket ${index + 1}`}{" "}
                — {item.score ?? "—"} (
                {item.over || item.overs || ""})
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

// ==========================================
// MATCH RESULT PAGE
// ==========================================

export default function MatchResult() {
  const { matchId } = useParams();

  const [score, setScore] = useState(null);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadResult = async () => {
      try {
        setLoading(true);
        setError("");

        if (!matchId) {
          throw new Error("Match ID nahi mila.");
        }

        // Public API: No admin token required
        const response = await fetch(
          `${API_BASE}/api/live-score/public/${encodeURIComponent(
            matchId
          )}`
        );

        const json = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            json.message || "Match result load nahi ho paya."
          );
        }

        if (!json.success || !json.liveScore) {
          throw new Error(
            json.message || "Match scorecard available nahi hai."
          );
        }

        if (!mounted) return;

        // Backend response:
        // { success, message, match, liveScore }
        setScore(json.liveScore);
        setMatch(json.match || null);

      } catch (err) {
        if (mounted) {
          setError(
            err.message || "Match result load nahi ho paya."
          );
          setScore(null);
          setMatch(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadResult();

    return () => {
      mounted = false;
    };
  }, [matchId]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-400">
        <RefreshCw className="mr-2 animate-spin" />
        Result loading...
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (!score) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-white">
        <AlertCircle
          className="mx-auto mb-3 text-red-400"
          size={36}
        />

        <h2 className="text-xl font-black">
          Result nahi mila
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl border border-white/10 px-5 py-3 text-sm font-bold hover:bg-white/10"
        >
          Try Again
        </button>

        <div>
          <Link
            to="/matches"
            className="mt-4 inline-block rounded-xl bg-red-600 px-5 py-3 text-sm font-bold"
          >
            Back to Matches
          </Link>
        </div>
      </div>
    );
  }

  // ==========================================
  // RESULT CALCULATION
  // ==========================================

  const innings = score.innings || [];

  const firstInnings = innings[0];
  const secondInnings = innings[1];

  const firstScore = Number(firstInnings?.score || 0);
  const secondScore = Number(secondInnings?.score || 0);

  const isCompleted =
    score.status === "Completed" ||
    match?.status === "Completed";

  let resultText = isCompleted
    ? "Match completed"
    : "Match in progress";

  if (isCompleted && firstInnings && secondInnings) {
    if (firstScore > secondScore) {
      resultText = `${firstInnings.battingTeam} won by ${
        firstScore - secondScore
      } runs`;
    } else if (secondScore > firstScore) {
      resultText = `${secondInnings.battingTeam} won by ${
        10 - Number(secondInnings.wickets || 0)
      } wickets`;
    } else {
      resultText = "Match Tied";
    }
  }

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="min-h-screen bg-[#080a0f] px-3 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">

        {/* Match Heading */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-300">
            <Trophy size={32} />
          </div>

          <p className="text-xs font-black uppercase tracking-[0.25em] text-emerald-400">
            Match Result
          </p>

          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            {match?.opponent
              ? `Fearless Fighters XI vs ${match.opponent}`
              : `${score.team || "Fearless Fighters XI"} vs ${
                  score.opponent || "Opponent"
                }`}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {match?.format || score.format || "Cricket Match"}
            {match?.venue ? ` · ${match.venue}` : ""}
          </p>
        </div>

        {/* Match Summary */}
        <section className="mb-6 rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-[#14251f] to-[#11141c] p-5 text-center sm:p-8">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-300">
            {isCompleted ? "Match Completed" : score.status}
          </p>

          <h2 className="mt-3 text-xl font-black sm:text-2xl">
            {resultText}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {innings.map((item, index) => (
              <div
                key={index}
                className="rounded-2xl border border-white/10 bg-black/20 p-4"
              >
                <p className="text-xs font-bold text-gray-400">
                  {item.battingTeam || `Innings ${index + 1}`}
                </p>

                <p className="mt-2 text-3xl font-black">
                  {item.score || 0}/{item.wickets || 0}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {oversText(item.legalBalls)} Overs
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Full Scorecard */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">
            Full Scorecard
          </h2>

          <span className="text-xs text-gray-500">
            {innings.length} Innings
          </span>
        </div>

        <div className="space-y-5">
          {innings.length ? (
            innings.map((item, index) => (
              <div key={index}>
                <div className="mb-2 text-xs font-black uppercase tracking-widest text-red-400">
                  Innings {index + 1}
                </div>

                <ScoreTable innings={item} />
              </div>
            ))
          ) : (
            <p className="rounded-xl border border-white/10 p-5 text-center text-gray-400">
              Scorecard abhi available nahi hai.
            </p>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/matches"
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold hover:bg-white/10"
          >
            All Matches
          </Link>

          <Link
            to="/"
            className="rounded-xl bg-red-600 px-5 py-3 text-sm font-bold hover:bg-red-500"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
