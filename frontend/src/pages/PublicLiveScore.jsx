
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function PublicLiveScore() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const response = await fetch(`${API}/api/matches/public-live`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load matches.");
        }

        setMatches(data.matches || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, []);

  return (
    <div className="min-h-screen bg-[#08090d] px-4 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-red-500">
            Fearless Fighters XI
          </p>

          <h1 className="text-4xl font-black md:text-5xl">
            LIVE SCORE
          </h1>

          <p className="mt-3 text-slate-400">
            Follow matches approved for public viewing.
          </p>
        </div>

        {loading && (
          <p className="py-16 text-center text-slate-400">
            Loading live matches...
          </p>
        )}

        {error && (
          <p className="py-10 text-center text-red-400">
            {error}
          </p>
        )}

        {!loading && !error && matches.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-bold">
              No Public Live Scores
            </h2>

            <p className="mt-2 text-slate-400">
              Live scores will appear here when Admin gives permission.
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {matches.map((match) => (
            <div
              key={match._id}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-400">
                  {match.status === "Live" ? "LIVE" : match.status}
                </span>

                <span className="text-sm text-slate-400">
                  {match.format}
                </span>
              </div>

              <h2 className="text-2xl font-bold">
                Fearless Fighters XI
              </h2>

              <p className="mt-1 text-slate-400">
                vs {match.opponent}
              </p>

              <div className="mt-5 space-y-2 text-sm text-slate-400">
                <p>Date: {match.date}</p>
                <p>Time: {match.time || "Not specified"}</p>
                <p>Venue: {match.venue || "Not specified"}</p>
              </div>

              <Link
                to={`/live-score/${match._id}`}
                className="mt-6 block rounded-lg bg-red-600 py-3 text-center font-bold text-white transition hover:bg-red-700"
              >
                View Live Score
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
