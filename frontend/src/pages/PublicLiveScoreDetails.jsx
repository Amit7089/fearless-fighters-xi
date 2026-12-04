
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const oversText = (balls = 0) =>
  `${Math.floor(balls / 6)}.${balls % 6}`;

export default function PublicLiveScoreDetails() {
  const { matchId } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchScore = async () => {
      try {
        const response = await fetch(
          `${API}/api/live-score/public/${matchId}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Live Score unavailable.");
        }

        if (active) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchScore();

    const interval = setInterval(fetchScore, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [matchId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090d] p-10 text-center text-white">
        Loading Live Score...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#08090d] p-10 text-center text-white">
        <h2 className="text-2xl font-bold">Live Score Unavailable</h2>
        <p className="mt-3 text-slate-400">{error}</p>
        <Link to="/live-score" className="mt-6 inline-block text-red-400">
          Back to Live Scores
        </Link>
      </div>
    );
  }

  const { match, liveScore } = data;

  // currentInnings 1-based है, जबकि array index 0-based है
  const innings =
    liveScore.innings?.[liveScore.currentInnings - 1];

  if (!innings) {
    return (
      <div className="min-h-screen bg-[#08090d] p-10 text-center text-white">
        Score details are not available.
      </div>
    );
  }

  const striker = innings.batsmen?.find(
    (b) => b.name === innings.striker
  );

  const nonStriker = innings.batsmen?.find(
    (b) => b.name === innings.nonStriker
  );

  const bowler = innings.bowlers?.find(
    (b) => b.name === innings.currentBowler
  );

  return (
    <div className="min-h-screen bg-[#08090d] px-4 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <Link to="/live-score" className="text-sm text-red-400">
          ← Back to Live Scores
        </Link>

        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-400">
              {liveScore.status === "Live" ? "LIVE" : liveScore.status}
            </span>

            <span className="text-sm text-slate-400">
              {match.format}
            </span>
          </div>

          <h1 className="mt-6 text-2xl font-black">
            {innings.battingTeam}
          </h1>

          <p className="mt-1 text-slate-400">
            vs {innings.bowlingTeam}
          </p>

          <div className="mt-8 rounded-xl bg-slate-800 p-6">
            <p className="text-sm text-slate-400">
              {innings.inningsNumber || liveScore.currentInnings}
              {liveScore.currentInnings === 1 ? "st" : "nd"} Innings
            </p>

            <p className="mt-2 text-5xl font-black">
              {innings.score}/{innings.wickets}
            </p>

            <p className="mt-2 text-slate-400">
              Overs: {oversText(innings.legalBalls)}
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-800 p-4">
              <h3 className="mb-3 font-bold">Batters</h3>

              <p>
                {striker?.name || innings.striker || "—"}*
                {" — "}
                {striker?.runs ?? 0} ({striker?.balls ?? 0})
              </p>

              <p className="mt-2">
                {nonStriker?.name || innings.nonStriker || "—"}
                {" — "}
                {nonStriker?.runs ?? 0} ({nonStriker?.balls ?? 0})
              </p>
            </div>

            <div className="rounded-xl bg-slate-800 p-4">
              <h3 className="mb-3 font-bold">Bowler</h3>

              <p>{bowler?.name || innings.currentBowler || "—"}</p>

              <p className="mt-2 text-sm text-slate-400">
                Runs: {bowler?.runsConceded ?? 0}
                {" | "}
                Wickets: {bowler?.wickets ?? 0}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-slate-800 p-4">
            <h3 className="mb-3 font-bold">Commentary</h3>

            {innings.commentary?.length ? (
              innings.commentary.slice().reverse().map((item, index) => (
                <p
                  key={index}
                  className="border-b border-slate-700 py-2 text-sm text-slate-300"
                >
                  {typeof item === "string"
                    ? item
                    : item.text || JSON.stringify(item)}
                </p>
              ))
            ) : (
              <p className="text-sm text-slate-400">
                No commentary available.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
