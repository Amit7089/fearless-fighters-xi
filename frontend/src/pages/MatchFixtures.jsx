import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Trophy,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowLeft,
  Search,
  Clock,
  Save,
  CheckCircle2,
  Activity,
  ClipboardList,
} from "lucide-react";

const TOURNAMENTS_KEY = "ffxi-tournaments-v1";

const emptyForm = {
  team1: "",
  team2: "",
  date: "",
  time: "",
  venue: "",
  status: "Scheduled",
  team1Runs: "",
  team1Overs: "",
  team2Runs: "",
  team2Overs: "",
  resultType: "Winner",
  winner: "",
  resultText: "",
};

function readTournaments() {
  try {
    const data = JSON.parse(
      localStorage.getItem(TOURNAMENTS_KEY) || "[]"
    );

    return Array.isArray(data)
      ? data.map((t) => ({
          ...t,
          fixtures: Array.isArray(t.fixtures) ? t.fixtures : [],
          standings: Array.isArray(t.standings) ? t.standings : [],
        }))
      : [];
  } catch (error) {
    console.error("Unable to read tournaments:", error);
    return [];
  }
}

// Cricket overs notation, e.g. 19.4 = 118 balls.
function oversToBalls(value) {
  const text = String(value ?? "").trim();

  if (!/^\d+(\.[0-5])?$/.test(text)) {
    return null;
  }

  const [overs, balls = "0"] = text.split(".");
  return Number(overs) * 6 + Number(balls);
}

function ballsToOvers(balls) {
  const value = Number(balls) || 0;
  return `${Math.floor(value / 6)}.${value % 6}`;
}

// हर completed fixture से Points Table दोबारा बनाएँ।
function recalculateStandings(tournament) {
  const teams = (tournament.standings || []).map((team) => ({
    ...team,
    played: 0,
    won: 0,
    lost: 0,
    tied: 0,
    noResult: 0,
    points: 0,
    runsFor: 0,
    runsAgainst: 0,
    ballsFor: 0,
    ballsAgainst: 0,
  }));

  const findTeam = (name) =>
    teams.find((team) => team.name === name);

  (tournament.fixtures || [])
    .filter((fixture) => fixture.status === "Completed")
    .forEach((fixture) => {
      const first = findTeam(fixture.team1);
      const second = findTeam(fixture.team2);

      if (!first || !second) return;

      first.played += 1;
      second.played += 1;

      if (fixture.resultType === "No Result") {
        first.noResult += 1;
        second.noResult += 1;
        first.points += 1;
        second.points += 1;
        return;
      }

      const runs1 = Number(fixture.team1Runs) || 0;
      const runs2 = Number(fixture.team2Runs) || 0;

      const balls1 = oversToBalls(fixture.team1Overs) || 0;
      const balls2 = oversToBalls(fixture.team2Overs) || 0;

      first.runsFor += runs1;
      first.runsAgainst += runs2;
      first.ballsFor += balls1;
      first.ballsAgainst += balls2;

      second.runsFor += runs2;
      second.runsAgainst += runs1;
      second.ballsFor += balls2;
      second.ballsAgainst += balls1;

      if (fixture.resultType === "Tie") {
        first.tied += 1;
        second.tied += 1;
        first.points += 1;
        second.points += 1;
      } else if (fixture.winner === first.name) {
        first.won += 1;
        second.lost += 1;
        first.points += 2;
      } else if (fixture.winner === second.name) {
        second.won += 1;
        first.lost += 1;
        second.points += 2;
      }
    });

  return teams;
}

function calculateNRR(team) {
  const ballsFor = Number(team.ballsFor) || 0;
  const ballsAgainst = Number(team.ballsAgainst) || 0;

  if (!ballsFor || !ballsAgainst) return "0.000";

  const runRateFor =
    Number(team.runsFor || 0) / (ballsFor / 6);

  const runRateAgainst =
    Number(team.runsAgainst || 0) / (ballsAgainst / 6);

  return (runRateFor - runRateAgainst).toFixed(3);
}

function formatDate(date) {
  if (!date) return "Date TBA";

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

export default function MatchFixtures() {
  const [tournaments, setTournaments] = useState(readTournaments);
  const [selectedTournamentId, setSelectedTournamentId] =
    useState(() => readTournaments()[0]?.id || "");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        TOURNAMENTS_KEY,
        JSON.stringify(tournaments)
      );
    } catch (error) {
      console.error("Unable to save tournament fixtures:", error);
      setNotice("Browser storage भर गया है।");
    }
  }, [tournaments]);

  // दूसरी tab में tournament update होने पर refresh करें।
  useEffect(() => {
    const syncTournaments = (event) => {
      if (event.key !== TOURNAMENTS_KEY) return;

      setTournaments(readTournaments());
    };

    window.addEventListener("storage", syncTournaments);

    return () => {
      window.removeEventListener("storage", syncTournaments);
    };
  }, []);

  const selectedTournament = tournaments.find(
    (t) => String(t.id) === String(selectedTournamentId)
  );

  const fixtures = selectedTournament?.fixtures || [];
  const teams = selectedTournament?.standings || [];

  const filteredFixtures = useMemo(() => {
    const query = search.toLowerCase().trim();

    return fixtures.filter((fixture) => {
      const matchesSearch =
        fixture.team1.toLowerCase().includes(query) ||
        fixture.team2.toLowerCase().includes(query) ||
        (fixture.venue || "").toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || fixture.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [fixtures, search, filter]);

  const stats = useMemo(
    () => ({
      total: fixtures.length,
      scheduled: fixtures.filter(
        (f) => f.status === "Scheduled"
      ).length,
      completed: fixtures.filter(
        (f) => f.status === "Completed"
      ).length,
    }),
    [fixtures]
  );

  const showNotice = (text) => setNotice(text);

  const updateTournament = (id, updater) => {
    setTournaments((prev) =>
      prev.map((tournament) =>
        String(tournament.id) === String(id)
          ? updater(tournament)
          : tournament
      )
    );
  };

  const openCreate = () => {
    if (!selectedTournament) {
      showNotice("पहले Tournament चुनें।");
      return;
    }

    if (teams.length < 2) {
      showNotice("Tournament में कम से कम 2 Teams जोड़ें।");
      return;
    }

    setEditingId(null);

    setForm({
      ...emptyForm,
      team1: teams[0]?.name || "",
      team2: teams[1]?.name || "",
      venue: selectedTournament.venue || "",
    });

    setModalOpen(true);
  };

  const openEdit = (fixture) => {
    setEditingId(fixture.id);

    setForm({
      ...emptyForm,
      ...fixture,
      team1Runs: fixture.team1Runs ?? "",
      team1Overs: fixture.team1Overs ?? "",
      team2Runs: fixture.team2Runs ?? "",
      team2Overs: fixture.team2Overs ?? "",
    });

    setModalOpen(true);
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!selectedTournament) return;

    if (!form.team1 || !form.team2) {
      showNotice("दोनों Teams चुनें।");
      return;
    }

    if (form.team1 === form.team2) {
      showNotice("एक Team अपने ही खिलाफ नहीं खेल सकती।");
      return;
    }

    if (!teams.some((team) => team.name === form.team1) ||
        !teams.some((team) => team.name === form.team2)) {
      showNotice("चुनी गई Team इस Tournament में मौजूद नहीं है।");
      return;
    }

    if (form.status === "Completed") {
      const runs1 = Number(form.team1Runs);
      const runs2 = Number(form.team2Runs);
      const balls1 = oversToBalls(form.team1Overs);
      const balls2 = oversToBalls(form.team2Overs);

      if (
        form.team1Runs === "" ||
        form.team2Runs === "" ||
        !Number.isInteger(runs1) ||
        !Number.isInteger(runs2) ||
        runs1 < 0 ||
        runs2 < 0 ||
        balls1 === null ||
        balls2 === null ||
        balls1 <= 0 ||
        balls2 <= 0
      ) {
        showNotice(
          "दोनों Teams के सही Runs और Overs दर्ज करें। Overs उदाहरण: 19.4"
        );
        return;
      }

      if (
        form.resultType === "Winner" &&
        ![form.team1, form.team2].includes(form.winner)
      ) {
        showNotice("Match Winner चुनें।");
        return;
      }
    }

    const fixtureData = {
      ...form,
      id: editingId || `fixture-${Date.now()}`,
      team1Runs:
        form.status === "Completed"
          ? Number(form.team1Runs)
          : "",
      team2Runs:
        form.status === "Completed"
          ? Number(form.team2Runs)
          : "",
      resultText:
        form.status === "Completed"
          ? form.resultText.trim()
          : "",
      updatedAt: new Date().toISOString(),
    };

    updateTournament(selectedTournament.id, (tournament) => {
      const existing = tournament.fixtures || [];

      const nextFixtures = editingId
        ? existing.map((fixture) =>
            fixture.id === editingId
              ? fixtureData
              : fixture
          )
        : [fixtureData, ...existing];

      return {
        ...tournament,
        fixtures: nextFixtures,
        standings: recalculateStandings({
          ...tournament,
          fixtures: nextFixtures,
        }),
      };
    });

    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);

    showNotice(
      editingId
        ? "Match successfully updated. Points Table recalculated."
        : "Match fixture created successfully."
    );
  };

  const deleteFixture = (fixture) => {
    if (
      !window.confirm(
        `${fixture.team1} vs ${fixture.team2} मैच delete करना चाहते हैं?`
      )
    ) {
      return;
    }

    updateTournament(selectedTournament.id, (tournament) => {
      const nextFixtures = tournament.fixtures.filter(
        (item) => item.id !== fixture.id
      );

      return {
        ...tournament,
        fixtures: nextFixtures,
        standings: recalculateStandings({
          ...tournament,
          fixtures: nextFixtures,
        }),
      };
    });

    showNotice(
      "Match deleted और Points Table दोबारा calculate हो गई।"
    );
  };

  const sortedStandings = useMemo(() => {
    if (!selectedTournament) return [];

    return [...teams].sort(
      (a, b) =>
        (Number(b.points) || 0) -
          (Number(a.points) || 0) ||
        Number(calculateNRR(b)) - Number(calculateNRR(a))
    );
  }, [teams, selectedTournament]);

  const statusStyle = (status) => {
    if (status === "Completed") {
      return "border-green-500/20 bg-green-500/10 text-green-400";
    }

    return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
  };

  if (tournaments.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08090d] px-4 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#11141c] p-7 text-center">
          <Trophy size={36} className="mx-auto text-red-400" />

          <h1 className="mt-5 text-2xl font-black">
            No Tournament Available
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            Match schedule करने से पहले Tournament Management
            में Tournament बनाएँ।
          </p>

          <Link
            to="/admin/tournaments"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold hover:bg-red-500"
          >
            <ArrowLeft size={17} />
            Tournament Management
          </Link>
        </div>
      </div>
    );
  }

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
              <Activity size={15} />
              Match Operations
            </p>

            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              Match Fixtures <span className="text-red-500">& Results</span>
            </h1>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Schedule matches and update tournament results.
            </p>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-black hover:bg-red-500"
          >
            <Plus size={18} />
            Schedule Match
          </button>
        </div>

        {/* Tournament Selector */}
        <section className="mb-6 rounded-2xl border border-white/10 bg-[#11141c] p-4 sm:p-5">
          <label className="mb-2 block text-xs font-bold text-gray-400">
            Select Tournament
          </label>

          <select
            value={selectedTournamentId}
            onChange={(e) =>
              setSelectedTournamentId(e.target.value)
            }
            className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500 sm:max-w-xl"
          >
            {tournaments.map((tournament) => (
              <option
                key={tournament.id}
                value={tournament.id}
              >
                {tournament.name}
              </option>
            ))}
          </select>

          {selectedTournament && (
            <p className="mt-3 text-xs text-gray-500">
              {selectedTournament.format} •{" "}
              {teams.length} Teams •{" "}
              {selectedTournament.status}
            </p>
          )}
        </section>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {[
            {
              label: "Total Fixtures",
              value: stats.total,
              icon: ClipboardList,
              color: "text-white",
            },
            {
              label: "Scheduled",
              value: stats.scheduled,
              icon: CalendarDays,
              color: "text-yellow-300",
            },
            {
              label: "Completed",
              value: stats.completed,
              icon: CheckCircle2,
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

        {/* Fixtures */}
        <section className="mb-7 overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
          <div className="space-y-4 border-b border-white/10 p-4 sm:p-5">
            <div>
              <h2 className="font-black">Match Schedule</h2>
              <p className="mt-1 text-xs text-gray-500">
                {filteredFixtures.length} match(es) found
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
                  placeholder="Search team or venue..."
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] py-3 pl-10 pr-4 text-sm outline-none focus:border-red-500"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
              >
                <option value="All">All Matches</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 p-3 sm:p-5 lg:grid-cols-2">
            {filteredFixtures.length === 0 ? (
              <div className="col-span-full py-12 text-center">
                <CalendarDays
                  size={36}
                  className="mx-auto text-gray-600"
                />

                <p className="mt-3 font-bold text-gray-300">
                  No Matches Found
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Schedule your first match for this tournament.
                </p>
              </div>
            ) : (
              filteredFixtures.map((fixture) => (
                <article
                  key={fixture.id}
                  className="rounded-2xl border border-white/10 bg-[#0c0f16] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                      {selectedTournament?.format || "Cricket"}
                    </span>

                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusStyle(
                        fixture.status
                      )}`}
                    >
                      {fixture.status}
                    </span>
                  </div>

                  <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                    <div className="min-w-0">
                      <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-gray-300">
                        <Shield size={21} />
                      </div>

                      <p className="truncate text-sm font-black">
                        {fixture.team1}
                      </p>

                      {fixture.status === "Completed" && (
                        <p className="mt-1 text-xl font-black text-white">
                          {fixture.team1Runs}/{fixture.team1Overs}
                        </p>
                      )}
                    </div>

                    <div className="text-xs font-black text-gray-600">
                      VS
                    </div>

                    <div className="min-w-0">
                      <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-gray-300">
                        <Shield size={21} />
                      </div>

                      <p className="truncate text-sm font-black">
                        {fixture.team2}
                      </p>

                      {fixture.status === "Completed" && (
                        <p className="mt-1 text-xl font-black text-white">
                          {fixture.team2Runs}/{fixture.team2Overs}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-white/10 pt-3 text-xs text-gray-400">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={14} />
                      {formatDate(fixture.date)}
                      {fixture.time && ` • ${fixture.time}`}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={14} />
                      {fixture.venue || "Venue TBA"}
                    </p>
                  </div>

                  {fixture.status === "Completed" && (
                    <div className="mt-3 rounded-xl bg-green-500/5 p-3">
                      <p className="text-xs font-bold text-green-400">
                        {fixture.resultType === "Winner"
                          ? `${fixture.winner} won`
                          : fixture.resultType}
                      </p>

                      {fixture.resultText && (
                        <p className="mt-1 text-xs text-gray-400">
                          {fixture.resultText}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-4 flex justify-end gap-2 border-t border-white/10 pt-3">
                    <button
                      onClick={() => openEdit(fixture)}
                      className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-bold text-gray-300 hover:bg-white/5"
                    >
                      <Pencil size={14} />
                      Edit / Result
                    </button>

                    <button
                      onClick={() => deleteFixture(fixture)}
                      className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                      title="Delete Match"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Points Table */}
        {selectedTournament && (
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
            <div className="border-b border-white/10 p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                Auto Updated Standings
              </p>

              <h2 className="mt-1 text-xl font-black">
                {selectedTournament.name}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Completed match results से points automatically calculate होते हैं।
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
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

                      <td className="px-3 py-4">{team.played}</td>
                      <td className="px-3 py-4 text-green-400">{team.won}</td>
                      <td className="px-3 py-4 text-red-400">{team.lost}</td>
                      <td className="px-3 py-4">{team.tied}</td>
                      <td className="px-3 py-4">{team.noResult}</td>

                      <td className="px-3 py-4 font-black text-white">
                        {team.points}
                      </td>

                      <td className="px-3 py-4 font-bold text-green-400">
                        {calculateNRR(team)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-white/10 p-4 text-xs leading-6 text-gray-500">
              P = Played, W = Won, L = Lost, T = Tie, NR = No Result.
              Win = 2 points, Tie/No Result = 1 point each.
              NRR runs और overs के आधार पर calculate होता है।
            </div>
          </section>
        )}

        <p className="mt-6 text-center text-[10px] text-gray-600">
          Fearless Fighters XI • Match Fixtures & Results • Frontend Demo
        </p>
      </div>

      {/* Schedule / Result Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/80 p-2 sm:items-center sm:p-5">
          <div className="my-auto max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151923] p-4 shadow-2xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Match Operations
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {editingId ? "Edit Match / Update Result" : "Schedule New Match"}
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

              {/* Teams */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Team 1 *
                  </label>

                  <select
                    required
                    value={form.team1}
                    onChange={(e) =>
                      setForm({ ...form, team1: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                  >
                    {teams.map((team) => (
                      <option key={team.id} value={team.name}>
                        {team.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Team 2 *
                  </label>

                  <select
                    required
                    value={form.team2}
                    onChange={(e) =>
                      setForm({ ...form, team2: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                  >
                    {teams.map((team) => (
                      <option key={team.id} value={team.name}>
                        {team.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date, Time, Venue */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Match Date
                  </label>

                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm text-white outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Match Time
                  </label>

                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) =>
                      setForm({ ...form, time: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm text-white outline-none focus:border-red-500"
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
                    setForm({ ...form, venue: e.target.value })
                  }
                  placeholder="Enter match venue"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              {/* Status */}
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Match Status
                </label>

                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                >
                  <option>Scheduled</option>
                  <option>Completed</option>
                </select>
              </div>

              {/* Result fields */}
              {form.status === "Completed" && (
                <div className="space-y-4 rounded-2xl border border-green-500/20 bg-green-500/[0.03] p-4">
                  <p className="text-sm font-black text-green-400">
                    Match Score & Result
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-bold text-gray-400">
                        {form.team1 || "Team 1"} Runs
                      </label>

                      <input
                        type="number"
                        min="0"
                        required
                        value={form.team1Runs}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            team1Runs: e.target.value,
                          })
                        }
                        placeholder="e.g. 185"
                        className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-gray-400">
                        {form.team1 || "Team 1"} Overs
                      </label>

                      <input
                        required
                        value={form.team1Overs}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            team1Overs: e.target.value,
                          })
                        }
                        placeholder="e.g. 20.0"
                        className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-gray-400">
                        {form.team2 || "Team 2"} Runs
                      </label>

                      <input
                        type="number"
                        min="0"
                        required
                        value={form.team2Runs}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            team2Runs: e.target.value,
                          })
                        }
                        placeholder="e.g. 178"
                        className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-gray-400">
                        {form.team2 || "Team 2"} Overs
                      </label>

                      <input
                        required
                        value={form.team2Overs}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            team2Overs: e.target.value,
                          })
                        }
                        placeholder="e.g. 19.4"
                        className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  <p className="text-[10px] leading-5 text-gray-500">
                    Overs cricket notation में भरें। उदाहरण: 19.4 का अर्थ
                    19 Overs और 4 Balls है, 19.4 decimal overs नहीं।
                  </p>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-gray-400">
                      Result Type
                    </label>

                    <select
                      value={form.resultType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          resultType: e.target.value,
                          winner: "",
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                    >
                      <option value="Winner">Winner</option>
                      <option value="Tie">Tie</option>
                      <option value="No Result">No Result</option>
                    </select>
                  </div>

                  {form.resultType === "Winner" && (
                    <div>
                      <label className="mb-2 block text-xs font-bold text-gray-400">
                        Match Winner *
                      </label>

                      <select
                        required
                        value={form.winner}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            winner: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                      >
                        <option value="">Select Winner</option>
                        <option value={form.team1}>
                          {form.team1}
                        </option>
                        <option value={form.team2}>
                          {form.team2}
                        </option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="mb-2 block text-xs font-bold text-gray-400">
                      Result Description
                    </label>

                    <input
                      value={form.resultText}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          resultText: e.target.value,
                        })
                      }
                      placeholder="e.g. Won by 7 wickets"
                      className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-3 text-sm outline-none focus:border-red-500"
                    />
                  </div>
                </div>
              )}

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
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-black hover:bg-red-500"
                >
                  <Save size={16} />
                  {editingId ? "Update Match" : "Save Match"}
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