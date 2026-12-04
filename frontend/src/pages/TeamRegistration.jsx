
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShieldCheck, Users, Trophy, Plus, Trash2 } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function TeamRegistration() {
  const { token } = useParams();

  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    teamName: "",
    captain: "",
    viceCaptain: "",
    wicketkeeper: "",
    contactNumber: "",
    players: [""],
  });

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const response = await fetch(
          `${API_BASE}/api/opponent-teams/form/${token}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Registration link is invalid or expired.");
        }

        setMatch(data.match || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [token]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updatePlayer = (index, value) => {
    const updated = [...form.players];
    updated[index] = value;
    updateField("players", updated);
  };

  const addPlayer = () => {
    if (form.players.length >= 11) return;
    updateField("players", [...form.players, ""]);
  };

  const removePlayer = (index) => {
    if (form.players.length <= 1) return;

    updateField(
      "players",
      form.players.filter((_, i) => i !== index)
    );
  };

  const playerOptions = form.players
    .map((name) => name.trim())
    .filter((name) => name);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const players = form.players.map((p) => p.trim()).filter(Boolean);

    if (!form.teamName.trim()) {
      return setError("Please enter your team name.");
    }

    if (players.length < 1 || players.length > 11) {
      return setError("Please enter between 1 and 11 players.");
    }

    if (new Set(players.map((p) => p.toLowerCase())).size !== players.length) {
      return setError("Duplicate player names are not allowed.");
    }

    if (!players.includes(form.captain)) {
      return setError("Please select the captain from your player list.");
    }

    if (form.viceCaptain && !players.includes(form.viceCaptain)) {
      return setError("Please select the vice-captain from your player list.");
    }

    if (form.wicketkeeper && !players.includes(form.wicketkeeper)) {
      return setError("Please select the wicketkeeper from your player list.");
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_BASE}/api/opponent-teams/submit/${token}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamName: form.teamName.trim(),
            captain: form.captain,
            viceCaptain: form.viceCaptain,
            wicketkeeper: form.wicketkeeper,
            contactNumber: form.contactNumber.trim(),
            players,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center text-white">
        Loading registration form...
      </div>
    );
  }

  if (error && !match) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center p-5">
        <div className="bg-[#151720] border border-red-500/30 rounded-2xl p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold text-white mb-3">
            Registration Unavailable
          </h2>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center p-5">
        <div className="bg-[#151720] border border-green-500/30 rounded-2xl p-8 max-w-md text-center">
          <ShieldCheck size={55} className="text-green-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-3">
            Registration Submitted!
          </h2>
          <p className="text-gray-400">
            Your team details have been submitted successfully.
            Your registration is pending admin approval.
          </p>
          <p className="text-green-400 mt-5 font-semibold">
            Thank you for registering with Fearless Fighters XI.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090d] text-white px-4 py-10">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-red-600 flex items-center justify-center mx-auto mb-4">
            <Trophy size={32} />
          </div>

          <p className="text-red-500 font-bold tracking-[3px] text-sm">
            FEARLESS FIGHTERS XI
          </p>

          <h1 className="text-3xl md:text-4xl font-black mt-3">
            Opponent Team Registration
          </h1>

          <p className="text-gray-400 mt-3">
            Register your squad for the upcoming match.
          </p>
        </div>

        {/* Match Details */}
        {match && (
          <div className="bg-[#151720] border border-white/10 rounded-2xl p-5 mb-6">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Trophy className="text-red-500" size={20} />
              Match Details
            </h3>

            <p className="text-gray-300">
              <span className="text-gray-500">Opponent:</span>{" "}
              {match.opponent || "Fearless Fighters XI"}
            </p>

            {match.date && (
              <p className="text-gray-300 mt-2">
                <span className="text-gray-500">Date:</span>{" "}
                {new Date(match.date).toLocaleDateString("en-IN")}
              </p>
            )}

            {match.venue && (
              <p className="text-gray-300 mt-2">
                <span className="text-gray-500">Venue:</span> {match.venue}
              </p>
            )}
          </div>
        )}

        {/* Registration Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#151720] border border-white/10 rounded-2xl p-5 md:p-8 space-y-6"
        >
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 mb-5">
              <Users className="text-red-500" />
              Team Information
            </h2>

            <label className="block text-sm text-gray-300 mb-2">
              Team Name *
            </label>
            <input
              required
              value={form.teamName}
              onChange={(e) => updateField("teamName", e.target.value)}
              placeholder="Enter your team name"
              className="w-full bg-[#0c0e15] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-red-500"
            />

            <label className="block text-sm text-gray-300 mt-5 mb-2">
              Captain Contact Number
            </label>
            <input
              type="tel"
              value={form.contactNumber}
              onChange={(e) => updateField("contactNumber", e.target.value)}
              placeholder="Enter contact number"
              className="w-full bg-[#0c0e15] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-red-500"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Players List</h2>
              <span className="text-sm text-gray-400">
                {playerOptions.length}/11 Players
              </span>
            </div>

            <div className="space-y-3">
              {form.players.map((player, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={player}
                    onChange={(e) => updatePlayer(index, e.target.value)}
                    placeholder={`Player ${index + 1} name`}
                    className="flex-1 min-w-0 bg-[#0c0e15] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-red-500"
                  />

                  <button
                    type="button"
                    onClick={() => removePlayer(index)}
                    disabled={form.players.length === 1}
                    className="px-3 rounded-xl bg-red-500/10 text-red-400 disabled:opacity-30"
                    aria-label={`Remove player ${index + 1}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addPlayer}
              disabled={form.players.length >= 11}
              className="mt-4 flex items-center gap-2 text-red-400 font-semibold disabled:opacity-40"
            >
              <Plus size={18} /> Add Player
            </button>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Team Roles</h2>

            {[
              ["captain", "Captain *"],
              ["viceCaptain", "Vice-Captain"],
              ["wicketkeeper", "Wicketkeeper"],
            ].map(([field, label]) => (
              <div key={field} className="mb-4">
                <label className="block text-sm text-gray-300 mb-2">
                  {label}
                </label>

                <select
                  required={field === "captain"}
                  value={form[field]}
                  onChange={(e) => updateField(field, e.target.value)}
                  className="w-full bg-[#0c0e15] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-red-500"
                >
                  <option value="">Select {label.replace(" *", "")}</option>
                  {playerOptions.map((name, index) => (
                    <option key={`${name}-${index}`} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl py-4 font-bold text-lg transition"
          >
            {submitting ? "Submitting..." : "Submit Team Registration"}
          </button>

          <p className="text-xs text-gray-500 text-center">
            Your team will be available for match selection after admin approval.
          </p>
        </form>

        <p className="text-center text-gray-600 text-xs mt-6">
          © Fearless Fighters XI | All Rights Reserved
        </p>
      </div>
    </div>
  );
}

export default TeamRegistration;
