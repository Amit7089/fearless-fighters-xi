
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Trophy,
  CalendarDays,
  MapPin,
  Clock3,
  Search,
  Target,
  Activity,
  CheckCircle2,
  Radio,
  Medal,
  ChevronRight,
  Shield,
  RefreshCw,
} from "lucide-react";

const TOURNAMENTS_KEY = "ffxi-tournaments-v1";

function readTournaments() {
  try {
    const stored = localStorage.getItem(TOURNAMENTS_KEY);
    const parsed = stored ? JSON.parse(stored) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed.map((tournament) => ({
      ...tournament,
      standings: Array.isArray(tournament.standings)
        ? tournament.standings
        : [],
      fixtures: Array.isArray(tournament.fixtures)
        ? tournament.fixtures
        : [],
    }));
  } catch (error) {
    console.error("Unable to load tournaments:", error);
    return [];
  }
}

function formatDate(date) {
  if (!date) return "Date TBA";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function calculateNRR(team) {
  const ballsFor = Number(team.ballsFor) || 0;
  const ballsAgainst = Number(team.ballsAgainst) || 0;

  if (ballsFor > 0 && ballsAgainst > 0) {
    const runRateFor =
      (Number(team.runsFor) || 0) / (ballsFor / 6);

    const runRateAgainst =
      (Number(team.runsAgainst) || 0) / (ballsAgainst / 6);

    return (runRateFor - runRateAgainst).toFixed(3);
  }

  // पुराने Tournament Data के लिए fallback
  if (Number(team.played) > 0) {
    const difference =
      (Number(team.runsFor) || 0) -
      (Number(team.runsAgainst) || 0);

    return (difference / Number(team.played)).toFixed(3);
  }

  return "0.000";
}

function getSortedStandings(standings) {
  return [...standings].sort((a, b) => {
    const pointsDifference =
      (Number(b.points) || 0) - (Number(a.points) || 0);

    if (pointsDifference !== 0) return pointsDifference;

    return Number(calculateNRR(b)) - Number(calculateNRR(a));
  });
}

function getStatusClass(status) {
  const value = String(status || "").toLowerCase();

  if (value === "live") {
    return "border-red-500/20 bg-red-500/10 text-red-400";
  }

  if (value === "completed") {
    return "border-green-500/20 bg-green-500/10 text-green-400";
  }

  return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
}

function getTournamentStatus(status) {
  const value = String(status || "").toLowerCase();

  if (value === "live") return "Live";
  if (value === "completed") return "Completed";

  return "Upcoming";
}

function getFixtureStatus(status) {
  const value = String(status || "").toLowerCase();

  if (value === "completed") return "Completed";
  if (value === "live") return "Live";

  return "Upcoming";
}

function getTournamentDate(tournament) {
  if (tournament.startDate && tournament.endDate) {
    return `${formatDate(tournament.startDate)} – ${formatDate(
      tournament.endDate
    )}`;
  }

  return formatDate(tournament.startDate);
}

export default function PublicTournaments() {
  const [tournaments, setTournaments] = useState(readTournaments);
  const [selectedId, setSelectedId] = useState("");
  const [activeTab, setActiveTab] = useState("Points Table");
  const [search, setSearch] = useState("");
  const [fixtureFilter, setFixtureFilter] = useState("All");

  // दूसरे tab में Admin द्वारा किया गया बदलाव पढ़ें।
  useEffect(() => {
    const syncTournaments = (event) => {
      if (event.key === TOURNAMENTS_KEY) {
        setTournaments(readTournaments());
      }
    };

    window.addEventListener("storage", syncTournaments);

    return () => {
      window.removeEventListener("storage", syncTournaments);
    };
  }, []);

  // Page पर वापस आने पर नवीनतम डेटा पढ़ें।
  useEffect(() => {
    const refresh = () => setTournaments(readTournaments());

    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);

    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  useEffect(() => {
    if (tournaments.length === 0) {
      setSelectedId("");
      return;
    }

    const exists = tournaments.some(
      (tournament) =>
        String(tournament.id) === String(selectedId)
    );

    if (!exists) {
      setSelectedId(String(tournaments[0].id));
    }
  }, [tournaments, selectedId]);

  const selectedTournament = tournaments.find(
    (tournament) =>
      String(tournament.id) === String(selectedId)
  );

  const standings = selectedTournament?.standings || [];
  const fixtures = selectedTournament?.fixtures || [];

  const sortedStandings = useMemo(
    () => getSortedStandings(standings),
    [standings]
  );

  const filteredStandings = useMemo(() => {
    const query = search.toLowerCase().trim();

    return sortedStandings.filter((team) =>
      String(team.name || "").toLowerCase().includes(query)
    );
  }, [sortedStandings, search]);

  const filteredFixtures = useMemo(() => {
    return fixtures
      .filter((fixture) => {
        const status = getFixtureStatus(fixture.status);

        return (
          fixtureFilter === "All" ||
          status === fixtureFilter
        );
      })
      .sort((a, b) => {
        return String(a.date || "").localeCompare(
          String(b.date || "")
        );
      });
  }, [fixtures, fixtureFilter]);

  const stats = useMemo(() => {
    return {
      teams: standings.length,
      matches: fixtures.length,
      completed: fixtures.filter(
        (fixture) => fixture.status === "Completed"
      ).length,
      upcoming: fixtures.filter(
        (fixture) => fixture.status === "Scheduled"
      ).length,
    };
  }, [standings, fixtures]);

  const tabs = ["Points Table", "Fixtures", "Results"];

  if (tournaments.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#08090d] px-4 py-20 text-white">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#11141c] p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
            <Trophy size={30} />
          </div>

          <h1 className="mt-5 text-2xl font-black">
            Tournaments Coming Soon
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            अभी कोई Tournament publish नहीं किया गया है।
            जल्द ही यहाँ Tournament Schedule और Points Table दिखाई देगी।
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold hover:bg-red-500"
          >
            Back to Home
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090d] text-white">

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0d1018]">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-red-600/10 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-yellow-500/5 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-red-400">
              <Trophy size={14} />
              Fearless Fighters XI
            </div>

            <h1 className="text-4xl font-black leading-tight sm:text-6xl">
              TOURNAMENT
              <span className="block text-red-500">
                CENTRAL
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
              Follow every match, check live tournament standings,
              explore fixtures and track your team's journey.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#tournament-details"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-black transition hover:bg-red-500"
              >
                Explore Tournaments
                <ChevronRight size={17} />
              </a>

              <Link
                to="/matches"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-gray-200 transition hover:bg-white/10"
              >
                Match Centre
              </Link>
            </div>
          </div>
        </div>
      </section>

      <main
        id="tournament-details"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >

        {/* Tournament Selector */}
        <section className="mb-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-400">
                Competition Centre
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Select Tournament
              </h2>
            </div>

            <button
              onClick={() => setTournaments(readTournaments())}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-bold text-gray-400 hover:bg-white/5 hover:text-white"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tournaments.map((tournament) => {
              const active =
                String(tournament.id) === String(selectedId);

              return (
                <button
                  key={tournament.id}
                  onClick={() => {
                    setSelectedId(String(tournament.id));
                    setSearch("");
                    setFixtureFilter("All");
                    setActiveTab("Points Table");
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-red-500/40 bg-red-500/[0.07]"
                      : "border-white/10 bg-[#11141c] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-red-400">
                      <Trophy size={21} />
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getStatusClass(
                        getTournamentStatus(tournament.status)
                      )}`}
                    >
                      {getTournamentStatus(tournament.status)}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-black">
                    {tournament.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {tournament.format || "Cricket"} •{" "}
                    {tournament.season || "Season"}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-gray-400">
                    <span>
                      {tournament.standings?.length || 0} Teams
                    </span>

                    <span className="flex items-center gap-1">
                      View Details
                      <ChevronRight size={14} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {selectedTournament && (
          <>
            {/* Selected Tournament Banner */}
            <section className="mb-6 overflow-hidden rounded-3xl border border-white/10 bg-[#11141c]">
              <div className="relative p-5 sm:p-7">
                <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-red-500/10 blur-[80px]" />

                <div className="relative flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-400">
                      Tournament Overview
                    </p>

                    <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                      {selectedTournament.name}
                    </h2>

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-gray-400">
                      <span className="flex items-center gap-2">
                        <Trophy size={14} className="text-yellow-400" />
                        {selectedTournament.format || "Cricket"}
                      </span>

                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        {getTournamentDate(selectedTournament)}
                      </span>

                      <span className="flex items-center gap-2">
                        <MapPin size={14} />
                        {selectedTournament.venue || "Venue TBA"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-2 text-xs font-black ${getStatusClass(
                      getTournamentStatus(selectedTournament.status)
                    )}`}
                  >
                    {getTournamentStatus(selectedTournament.status)}
                  </span>
                </div>

                {selectedTournament.description && (
                  <p className="relative mt-5 max-w-3xl text-sm leading-6 text-gray-400">
                    {selectedTournament.description}
                  </p>
                )}
              </div>
            </section>

            {/* Stats */}
            <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                {
                  label: "Participating Teams",
                  value: stats.teams,
                  icon: Shield,
                  color: "text-blue-400",
                },
                {
                  label: "Total Matches",
                  value: stats.matches,
                  icon: Activity,
                  color: "text-purple-400",
                },
                {
                  label: "Completed",
                  value: stats.completed,
                  icon: CheckCircle2,
                  color: "text-green-400",
                },
                {
                  label: "Upcoming",
                  value: stats.upcoming,
                  icon: Clock3,
                  color: "text-yellow-400",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-[#11141c] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] text-gray-500 sm:text-xs">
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
            </section>

            {/* Tabs */}
            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
              <div className="flex gap-1 overflow-x-auto border-b border-white/10 p-3 sm:p-4">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      setSearch("");
                    }}
                    className={`whitespace-nowrap rounded-xl px-4 py-3 text-xs font-black transition sm:text-sm ${
                      activeTab === tab
                        ? "bg-red-600 text-white"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Points Table */}
              {activeTab === "Points Table" && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                    <div>
                      <h3 className="font-black">
                        Tournament Standings
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Team rankings and performance
                      </p>
                    </div>

                    <div className="relative w-full sm:w-60">
                      <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                      />

                      <input
                        value={search}
                        onChange={(event) =>
                          setSearch(event.target.value)
                        }
                        placeholder="Search team..."
                        className="w-full rounded-xl border border-white/10 bg-[#090b10] py-2.5 pl-9 pr-3 text-xs outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  {standings.length === 0 ? (
                    <div className="px-4 py-14 text-center">
                      <Medal
                        size={34}
                        className="mx-auto text-gray-600"
                      />

                      <p className="mt-3 font-bold text-gray-300">
                        Points Table Not Available
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Teams अभी इस Tournament में add नहीं की गई हैं।
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-xs">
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
                                  className="px-4 py-4 font-bold"
                                >
                                  {heading}
                                </th>
                              ))}
                            </tr>
                          </thead>

                          <tbody>
                            {filteredStandings.map((team, index) => (
                              <tr
                                key={team.id || team.name}
                                className="border-t border-white/5 transition hover:bg-white/[0.02]"
                              >
                                <td className="px-4 py-4">
                                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 font-black text-gray-400">
                                    {sortedStandings.findIndex(
                                      (item) =>
                                        item.id === team.id
                                    ) + 1}
                                  </div>
                                </td>

                                <td className="px-4 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                                      <Shield size={17} />
                                    </div>

                                    <span className="font-black text-white">
                                      {team.name}
                                    </span>
                                  </div>
                                </td>

                                <td className="px-4 py-4 text-gray-300">
                                  {team.played || 0}
                                </td>

                                <td className="px-4 py-4 font-bold text-green-400">
                                  {team.won || 0}
                                </td>

                                <td className="px-4 py-4 text-red-400">
                                  {team.lost || 0}
                                </td>

                                <td className="px-4 py-4 text-gray-300">
                                  {team.tied || 0}
                                </td>

                                <td className="px-4 py-4 text-gray-300">
                                  {team.noResult || 0}
                                </td>

                                <td className="px-4 py-4">
                                  <span className="rounded-lg bg-red-500/10 px-3 py-1.5 font-black text-red-400">
                                    {team.points || 0}
                                  </span>
                                </td>

                                <td className="px-4 py-4 font-bold text-gray-200">
                                  {calculateNRR(team)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="border-t border-white/10 p-4 text-[10px] leading-5 text-gray-500">
                        P = Played • W = Won • L = Lost • T = Tie •
                        NR = No Result. Points and NRR are based on
                        the match data entered by the tournament admin.
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Fixtures */}
              {activeTab === "Fixtures" && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                    <div>
                      <h3 className="font-black">
                        Match Fixtures
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Upcoming and scheduled matches
                      </p>
                    </div>

                    <select
                      value={fixtureFilter}
                      onChange={(event) =>
                        setFixtureFilter(event.target.value)
                      }
                      className="rounded-xl border border-white/10 bg-[#090b10] px-3 py-2.5 text-xs outline-none focus:border-red-500"
                    >
                      <option value="All">All Matches</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Live">Live</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div className="grid gap-3 p-3 sm:grid-cols-2 sm:p-5">
                    {filteredFixtures.length === 0 ? (
                      <div className="col-span-full py-12 text-center">
                        <CalendarDays
                          size={34}
                          className="mx-auto text-gray-600"
                        />

                        <p className="mt-3 font-bold text-gray-300">
                          No Fixtures Available
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Match schedule अभी publish नहीं हुआ है।
                        </p>
                      </div>
                    ) : (
                      filteredFixtures
                        .filter(
                          (fixture) =>
                            getFixtureStatus(fixture.status) !==
                            "Completed"
                        )
                        .map((fixture) => (
                          <article
                            key={fixture.id}
                            className="rounded-2xl border border-white/10 bg-[#0c0f16] p-4"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                                {selectedTournament.format || "Cricket"}
                              </span>

                              <span
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getStatusClass(
                                  getFixtureStatus(fixture.status)
                                )}`}
                              >
                                {getFixtureStatus(fixture.status)}
                              </span>
                            </div>

                            <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                              <div className="min-w-0">
                                <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-gray-300">
                                  <Shield size={20} />
                                </div>

                                <p className="break-words text-xs font-black">
                                  {fixture.team1}
                                </p>
                              </div>

                              <span className="text-xs font-black text-gray-600">
                                VS
                              </span>

                              <div className="min-w-0">
                                <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-gray-300">
                                  <Shield size={20} />
                                </div>

                                <p className="break-words text-xs font-black">
                                  {fixture.team2}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-2 border-t border-white/10 pt-3 text-xs text-gray-400">
                              <p className="flex items-center gap-2">
                                <CalendarDays size={14} />
                                {formatDate(fixture.date)}
                              </p>

                              {fixture.time && (
                                <p className="flex items-center gap-2">
                                  <Clock3 size={14} />
                                  {fixture.time}
                                </p>
                              )}

                              <p className="flex items-center gap-2">
                                <MapPin size={14} />
                                {fixture.venue || "Venue TBA"}
                              </p>
                            </div>
                          </article>
                        ))
                    )}
                  </div>
                </div>
              )}

              {/* Results */}
              {activeTab === "Results" && (
                <div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-black">
                      Completed Match Results
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Tournament match history
                    </p>
                  </div>

                  <div className="space-y-3 p-3 sm:p-5">
                    {filteredFixtures.filter(
                      (fixture) =>
                        getFixtureStatus(fixture.status) ===
                        "Completed"
                    ).length === 0 ? (
                      <div className="py-12 text-center">
                        <CheckCircle2
                          size={34}
                          className="mx-auto text-gray-600"
                        />

                        <p className="mt-3 font-bold text-gray-300">
                          No Results Available
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Completed match results यहाँ दिखाई देंगे।
                        </p>
                      </div>
                    ) : (
                      filteredFixtures
                        .filter(
                          (fixture) =>
                            getFixtureStatus(fixture.status) ===
                            "Completed"
                        )
                        .map((fixture) => (
                          <article
                            key={fixture.id}
                            className="rounded-2xl border border-white/10 bg-[#0c0f16] p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-green-400">
                                <CheckCircle2
                                  size={12}
                                  className="mr-1 inline"
                                />
                                Match Completed
                              </span>

                              <span className="text-[10px] text-gray-500">
                                {formatDate(fixture.date)}
                              </span>
                            </div>

                            <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                              <div className="min-w-0">
                                <p className="break-words text-xs font-black">
                                  {fixture.team1}
                                </p>

                                <p className="mt-2 text-2xl font-black">
                                  {fixture.team1Runs ?? "—"}
                                </p>

                                <p className="text-[10px] text-gray-500">
                                  {fixture.team1Overs
                                    ? `${fixture.team1Overs} Overs`
                                    : ""}
                                </p>
                              </div>

                              <span className="text-[10px] font-black text-gray-600">
                                VS
                              </span>

                              <div className="min-w-0">
                                <p className="break-words text-xs font-black">
                                  {fixture.team2}
                                </p>

                                <p className="mt-2 text-2xl font-black">
                                  {fixture.team2Runs ?? "—"}
                                </p>

                                <p className="text-[10px] text-gray-500">
                                  {fixture.team2Overs
                                    ? `${fixture.team2Overs} Overs`
                                    : ""}
                                </p>
                              </div>
                            </div>

                            <div className="rounded-xl border border-green-500/10 bg-green-500/[0.04] p-3">
                              <p className="text-xs font-black text-green-400">
                                {fixture.resultType === "Winner"
                                  ? `${fixture.winner} won`
                                  : fixture.resultType || "Result"}
                              </p>

                              {fixture.resultText && (
                                <p className="mt-1 text-xs text-gray-400">
                                  {fixture.resultText}
                                </p>
                              )}
                            </div>
                          </article>
                        ))
                    )}
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[10px] text-gray-600">
          <span>
            Fearless Fighters XI • Tournament Centre
          </span>

          <Link
            to="/"
            className="flex items-center gap-1 hover:text-white"
          >
            Back to Home
            <ChevronRight size={13} />
          </Link>
        </div>
      </main>
    </div>
  );
}
