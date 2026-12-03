import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Trophy,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  Shield,
  Award,
  Save,
  Eye,
  Activity,
} from "lucide-react";

const STORAGE_KEY = "ffxi-tournaments-v1";

const emptyForm = {
  name: "",
  format: "T20",
  season: "",
  venue: "",
  startDate: "",
  endDate: "",
  status: "Upcoming",
  teamsText: "",
};

function createStandings(teams = []) {
  return teams.map((team, index) => ({
    id: `team-${Date.now()}-${index}`,
    name: team,
    played: 0,
    won: 0,
    lost: 0,
    tied: 0,
    noResult: 0,
    points: 0,
    runsFor: 0,
    runsAgainst: 0,
  }));
}

function readTournaments() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved !== null) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (error) {
    console.error("Unable to load tournaments:", error);
  }

  return [];
}

function calculateNRR(team) {
  const scored = Number(team.runsFor) || 0;
  const conceded = Number(team.runsAgainst) || 0;

  if (!team.played || !scored && !conceded) return "0.000";

  // यह एक सरल अनुमानित NRR है।
  // Official NRR के लिए overs और all-out details आवश्यक हैं।
  return ((scored - conceded) / team.played).toFixed(3);
}

export default function TournamentManagement() {
  const [tournaments, setTournaments] = useState(readTournaments);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");

  // Save tournaments.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tournaments)
      );
    } catch (error) {
      console.error("Unable to save tournaments:", error);
      setNotice("Storage में जगह कम है।");
    }
  }, [tournaments]);

  const filteredTournaments = useMemo(() => {
    return tournaments.filter((tournament) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        tournament.name.toLowerCase().includes(query) ||
        tournament.venue.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || tournament.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [tournaments, search, filter]);

  const selectedTournament = tournaments.find(
    (item) => item.id === selectedId
  );

  const stats = useMemo(
    () => ({
      total: tournaments.length,
      upcoming: tournaments.filter(
        (item) => item.status === "Upcoming"
      ).length,
      live: tournaments.filter(
        (item) => item.status === "Live"
      ).length,
      completed: tournaments.filter(
        (item) => item.status === "Completed"
      ).length,
    }),
    [tournaments]
  );

  const showNotice = (message) => {
    setNotice(message);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (tournament) => {
    setEditingId(tournament.id);

    setForm({
      name: tournament.name,
      format: tournament.format,
      season: tournament.season || "",
      venue: tournament.venue || "",
      startDate: tournament.startDate || "",
      endDate: tournament.endDate || "",
      status: tournament.status,
      teamsText: (tournament.standings || [])
        .map((team) => team.name)
        .join(", "),
    });

    setModalOpen(true);
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      showNotice("Tournament का नाम भरें।");
      return;
    }

    const teamNames = [
      ...new Set(
        form.teamsText
          .split(",")
          .map((team) => team.trim())
          .filter(Boolean)
      ),
    ];

    if (teamNames.length < 2) {
      showNotice("कम से कम 2 Teams जोड़ें।");
      return;
    }

    if (
      form.startDate &&
      form.endDate &&
      form.endDate < form.startDate
    ) {
      showNotice("End Date, Start Date से पहले नहीं हो सकती।");
      return;
    }

    const tournamentData = {
      id: editingId || `tournament-${Date.now()}`,
      name: form.name.trim(),
      format: form.format,
      season: form.season.trim(),
      venue: form.venue.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      status: form.status,
      standings: teamNames.map((name) => {
        const existing = editingId
          ? tournaments
              .find((item) => item.id === editingId)
              ?.standings?.find((team) => team.name === name)
          : null;

        return (
          existing || {
            id: `team-${Date.now()}-${name}`,
            name,
            played: 0,
            won: 0,
            lost: 0,
            tied: 0,
            noResult: 0,
            points: 0,
            runsFor: 0,
            runsAgainst: 0,
          }
        );
      }),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      setTournaments((prev) =>
        prev.map((item) =>
          item.id === editingId ? tournamentData : item
        )
      );

      showNotice("Tournament successfully updated!");
    } else {
      setTournaments((prev) => [
        tournamentData,
        ...prev,
      ]);

      setSelectedId(tournamentData.id);
      showNotice("New Tournament successfully created!");
    }

    setModalOpen(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteTournament = (tournament) => {
    const confirmed = window.confirm(
      `"${tournament.name}" को delete करना चाहते हैं?`
    );

    if (!confirmed) return;

    setTournaments((prev) =>
      prev.filter((item) => item.id !== tournament.id)
    );

    if (selectedId === tournament.id) {
      setSelectedId("");
    }

    showNotice("Tournament deleted successfully.");
  };

  const updateStatus = (id, status) => {
    setTournaments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    showNotice(`Tournament status: ${status}`);
  };

  const updateTeam = (teamId, field, value) => {
    setTournaments((prev) =>
      prev.map((tournament) => {
        if (tournament.id !== selectedId) return tournament;

        const updatedStandings = tournament.standings.map(
          (team) => {
            if (team.id !== teamId) return team;

            const numericFields = [
              "played",
              "won",
              "lost",
              "tied",
              "noResult",
              "points",
              "runsFor",
              "runsAgainst",
            ];

            return {
              ...team,
              [field]: numericFields.includes(field)
                ? Math.max(0, Number(value) || 0)
                : value,
            };
          }
        );

        return {
          ...tournament,
          standings: updatedStandings,
        };
      })
    );
  };

  const sortedStandings = useMemo(() => {
    if (!selectedTournament) return [];

    return [...selectedTournament.standings].sort(
      (a, b) =>
        b.points - a.points ||
        Number(calculateNRR(b)) - Number(calculateNRR(a))
    );
  }, [selectedTournament]);

  const statusStyle = (status) => {
    if (status === "Live") {
      return "border-red-500/20 bg-red-500/10 text-red-400";
    }

    if (status === "Completed") {
      return "border-green-500/20 bg-green-500/10 text-green-400";
    }

    return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
  };

  return (
    <div className="min-h-screen bg-[#08090d] px-3 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              to="/admin"
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to Admin Dashboard
            </Link>

            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-red-400">
              <Trophy size={15} />
              Tournament Administration
            </p>

            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              Tournament <span className="text-red-500">Management</span>
            </h1>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Create tournaments, manage teams and update points tables.
            </p>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-black hover:bg-red-500"
          >
            <Plus size={18} />
            Create Tournament
          </button>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: "Total Tournaments",
              value: stats.total,
              icon: Trophy,
              color: "text-white",
            },
            {
              label: "Upcoming",
              value: stats.upcoming,
              icon: CalendarDays,
              color: "text-yellow-300",
            },
            {
              label: "Live",
              value: stats.live,
              icon: Activity,
              color: "text-red-400",
            },
            {
              label: "Completed",
              value: stats.completed,
              icon: Award,
              color: "text-green-400",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-[#11141c] p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-gray-500">
                    {item.label}
                  </p>

                  <Icon size={18} className={item.color} />
                </div>

                <p className="mt-3 text-2xl font-black">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Tournament List */}
        <section className="mb-7 overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
          <div className="space-y-4 border-b border-white/10 p-4 sm:p-5">
            <div>
              <h2 className="font-black">All Tournaments</h2>
              <p className="mt-1 text-xs text-gray-500">
                {filteredTournaments.length} tournament(s) found
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tournament or venue..."
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] py-3 pl-10 pr-4 text-sm outline-none focus:border-red-500"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
              >
                <option value="All">All Status</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Live">Live</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 p-3 sm:p-5 lg:grid-cols-2">
            {filteredTournaments.length === 0 ? (
              <div className="col-span-full py-12 text-center">
                <Trophy
                  size={38}
                  className="mx-auto text-gray-600"
                />

                <p className="mt-3 font-bold text-gray-300">
                  No tournaments found
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Create your first tournament to get started.
                </p>
              </div>
            ) : (
              filteredTournaments.map((tournament) => (
                <article
                  key={tournament.id}
                  className={`rounded-2xl border bg-[#0c0f16] p-4 transition ${
                    selectedId === tournament.id
                      ? "border-red-500/50"
                      : "border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                        <Trophy size={23} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-black">
                          {tournament.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {tournament.format}
                          {tournament.season
                            ? ` • ${tournament.season}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusStyle(
                        tournament.status
                      )}`}
                    >
                      {tournament.status}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-2">
                      <MapPin size={14} />
                      <span className="truncate">
                        {tournament.venue || "Venue TBA"}
                      </span>
                    </span>

                    <span className="flex items-center gap-2">
                      <Users size={14} />
                      {tournament.standings.length} Teams
                    </span>

                    <span className="flex items-center gap-2">
                      <CalendarDays size={14} />
                      {tournament.startDate || "Date TBA"}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <button
                      onClick={() => setSelectedId(tournament.id)}
                      className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-bold text-gray-300 hover:bg-white/10"
                    >
                      <Eye size={14} />
                      Manage Points Table
                    </button>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(tournament)}
                        title="Edit Tournament"
                        className="rounded-lg border border-white/10 p-2 text-gray-300 hover:bg-white/10"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        onClick={() => deleteTournament(tournament)}
                        title="Delete Tournament"
                        className="rounded-lg border border-red-500/20 p-2 text-red-300 hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[10px] text-gray-500">
                      Update status:
                    </span>

                    <select
                      value={tournament.status}
                      onChange={(e) =>
                        updateStatus(tournament.id, e.target.value)
                      }
                      className="rounded-lg border border-white/10 bg-[#090b10] px-2 py-1.5 text-xs outline-none"
                    >
                      <option>Upcoming</option>
                      <option>Live</option>
                      <option>Completed</option>
                    </select>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Points Table */}
        {selectedTournament && (
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Tournament Standings
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {selectedTournament.name}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Update each team's match record and points.
                </p>
              </div>

              <button
                onClick={() => setSelectedId("")}
                className="rounded-lg border border-white/10 p-2 text-gray-400 hover:bg-white/5"
                title="Close Points Table"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-xs">
                <thead className="bg-[#090b10] text-gray-400">
                  <tr>
                    {[
                      "#",
                      "Team",
                      "P",
                      "W",
                      "L",
                      "T",
                      "NR",
                      "Points",
                      "Runs For",
                      "Runs Against",
                      "NRR",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-3 py-4 font-bold"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {sortedStandings.map((team, index) => (
                    <tr
                      key={team.id}
                      className="border-t border-white/5"
                    >
                      <td className="px-3 py-4 font-bold text-gray-500">
                        {index + 1}
                      </td>

                      <td className="px-3 py-4 font-bold text-white">
                        {team.name}
                      </td>

                      {[
                        "played",
                        "won",
                        "lost",
                        "tied",
                        "noResult",
                        "points",
                        "runsFor",
                        "runsAgainst",
                      ].map((field) => (
                        <td key={field} className="px-2 py-3">
                          <input
                            type="number"
                            min="0"
                            value={team[field] ?? 0}
                            onChange={(e) =>
                              updateTeam(
                                team.id,
                                field,
                                e.target.value
                              )
                            }
                            className="w-16 rounded-lg border border-white/10 bg-[#090b10] px-2 py-2 text-center text-white outline-none focus:border-red-500"
                          />
                        </td>
                      ))}

                      <td className="px-3 py-4 font-bold text-green-400">
                        {calculateNRR(team)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-white/10 p-4">
              <p className="text-xs leading-6 text-gray-500">
                P = Played, W = Won, L = Lost, T = Tied, NR = No Result.
                Points और Runs के आंकड़े Admin द्वारा manually update
                किए जाते हैं। यह Points Table अभी automatic match
                result calculation से connected नहीं है।
              </p>

              <div className="mt-3 flex items-center gap-2 text-xs text-green-400">
                <Save size={15} />
                Changes automatically browser में save होते हैं।
              </div>
            </div>
          </section>
        )}

        <p className="mt-6 text-center text-[10px] text-gray-600">
          Fearless Fighters XI • Tournament Management • Frontend Demo
        </p>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/80 p-2 sm:items-center sm:p-5">
          <div className="my-auto max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151923] p-4 shadow-2xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Tournament Setup
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {editingId
                    ? "Edit Tournament"
                    : "Create New Tournament"}
                </h2>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-white/5 p-2 text-gray-400"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Tournament Name *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  placeholder="e.g. FF XI Premier League"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Match Format
                  </label>

                  <select
                    value={form.format}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        format: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    <option>T10</option>
                    <option>T20</option>
                    <option>ODI</option>
                    <option>Test</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Season / Year
                  </label>

                  <input
                    value={form.season}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        season: e.target.value,
                      })
                    }
                    placeholder="e.g. 2026"
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Venue
                </label>

                <input
                  value={form.venue}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      venue: e.target.value,
                    })
                  }
                  placeholder="Enter tournament venue"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Start Date
                  </label>

                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        startDate: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm text-white outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    End Date
                  </label>

                  <input
                    type="date"
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        endDate: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm text-white outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Tournament Status
                </label>

                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                >
                  <option>Upcoming</option>
                  <option>Live</option>
                  <option>Completed</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Team Names *
                </label>

                <textarea
                  required
                  rows={4}
                  value={form.teamsText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      teamsText: e.target.value,
                    })
                  }
                  placeholder="Royal Strikers, Super Kings, Cricket Warriors"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />

                <p className="mt-2 text-[10px] text-gray-500">
                  Teams के नाम comma से अलग करके लिखें।
                </p>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-gray-300"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-red-600 px-6 py-3 text-sm font-black hover:bg-red-500"
                >
                  {editingId
                    ? "Save Changes"
                    : "Create Tournament"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notice */}
      {notice && (
        <div className="fixed bottom-5 left-1/2 z-[70] flex max-w-[90%] -translate-x-1/2 items-center gap-3 rounded-xl border border-white/10 bg-[#252a36] px-4 py-3 text-xs font-bold shadow-2xl">
          <span>{notice}</span>

          <button
            onClick={() => setNotice("")}
            className="text-gray-400"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}