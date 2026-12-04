import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  MapPin,
  Plus,
  Search,
  Shield,
  Trash2,
  Trophy,
  Users,
  X,
  Pencil,
  Menu,
  Radio,
  ClipboardList,
  Target,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Link2,
  Copy,
  Eye,
  EyeOff,
} from "lucide-react";
import { Link } from "react-router-dom";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const emptyForm = {
  opponent: "",
  date: "",
  time: "",
  venue: "",
  format: "T20",
  scorer: "",
  battingXI: "",
  bowlingXI: "",
};

const statusStyles = {
  Upcoming: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  Live: "bg-red-500/10 text-red-300 border-red-500/20",
  Completed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
};

const getAdminHeaders = () => {
  const token = localStorage.getItem("adminToken");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

const navigation = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Match Management", path: "/admin/matches", icon: CalendarDays },
  { label: "Player Management", path: "/admin/players", icon: Users },
  { label: "Playing XI", path: "/admin/playing-xi", icon: Target },
  {
    label: "Live Scoring",
    path: "/admin/live-scoring",
    icon: Radio,
  },
  { label: "Tournaments", path: "/admin/tournaments", icon: Trophy },
  { label: "Fixtures & Results", path: "/admin/matches", icon: ClipboardList },
];

function normalizeMatch(match) {
  return {
    ...match,
    id: String(match._id || match.id),
    battingXI: Array.isArray(match.battingXI) ? match.battingXI : [],
    bowlingXI: Array.isArray(match.bowlingXI) ? match.bowlingXI : [],
    opponent: match.opponent || "",
    date: match.date || "",
    time: match.time || "",
    venue: match.venue || "",
    format: match.format || "T20",
    status: match.status || "Upcoming",
    scorer: match.scorer || "",
    isPublicLiveScore: Boolean(match.isPublicLiveScore),
  };
}

function parsePlayerNames(value) {
  return String(value || "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

export default function AdminDashboard() {
  const [matches, setMatches] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [mobileMenu, setMobileMenu] = useState(false);
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const [apiError, setApiError] = useState("");

  // Opponent registration link states
  const [generatingInviteId, setGeneratingInviteId] = useState("");
  const [inviteLinks, setInviteLinks] = useState({});

  // Opponent team approval states
  const [openSubmissionMatchId, setOpenSubmissionMatchId] = useState("");
  const [submissionsByMatch, setSubmissionsByMatch] = useState({});
  const [loadingSubmissionsId, setLoadingSubmissionsId] = useState("");
  const [updatingSubmissionId, setUpdatingSubmissionId] = useState("");

  // Public Live Score permission state
  const [updatingPublicScoreId, setUpdatingPublicScoreId] = useState("");

  // Notification
  const showMessage = (text) => {
    setMessage(text);
  };

  // Fetch Matches
  const fetchMatches = async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch(`${API_BASE}/api/matches`, {
        headers: getAdminHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Matches load नहीं हो पाए।");
      }

      const list = Array.isArray(result)
        ? result
        : result.data || result.matches || [];

      setMatches(list.map(normalizeMatch));
    } catch (error) {
      console.error("Fetch Matches Error:", error);
      setApiError(error.message || "Backend से connection नहीं हो पाया।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  // Dashboard Statistics
  const stats = useMemo(
    () => ({
      total: matches.length,
      upcoming: matches.filter((match) => match.status === "Upcoming").length,
      live: matches.filter((match) => match.status === "Live").length,
      completed: matches.filter((match) => match.status === "Completed").length,
    }),
    [matches],
  );

  // Search and Filter
  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      const opponent = String(match.opponent || "").toLowerCase();
      const searchText = search.trim().toLowerCase();
      const matchesSearch = opponent.includes(searchText);
      const matchesFilter = filter === "All" || match.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [matches, search, filter]);

  // Create Match Modal
  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setModalOpen(true);
  };

  // Edit Match Modal
  const openEditModal = (match) => {
    setEditingId(match.id);

    setForm({
      opponent: match.opponent || "",
      date: match.date || "",
      time: match.time || "",
      venue: match.venue || "",
      format: match.format || "T20",
      scorer: match.scorer || "",
      battingXI: Array.isArray(match.battingXI)
        ? match.battingXI.join(", ")
        : "",
      bowlingXI: Array.isArray(match.bowlingXI)
        ? match.bowlingXI.join(", ")
        : "",
    });

    setMessage("");
    setModalOpen(true);
  };

  // Create / Update Match
  const handleSave = async (event) => {
    event.preventDefault();

    if (
      !form.opponent.trim() ||
      !form.date ||
      !form.time ||
      !form.venue.trim()
    ) {
      showMessage("Please fill all required match details.");
      return;
    }

    const matchData = {
      opponent: form.opponent.trim(),
      date: form.date,
      time: form.time,
      venue: form.venue.trim(),
      format: form.format,
      scorer: form.scorer.trim(),
      battingXI: parsePlayerNames(form.battingXI),
      bowlingXI: parsePlayerNames(form.bowlingXI),
    };

    try {
      setSaving(true);
      setMessage("");

      const isEditing = Boolean(editingId);

      const url = isEditing
        ? `${API_BASE}/api/matches/${encodeURIComponent(editingId)}`
        : `${API_BASE}/api/matches`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify(matchData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Match save नहीं हुआ।");
      }

      await fetchMatches();

      setModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);

      showMessage(
        isEditing
          ? "Match details updated successfully."
          : "New match created successfully.",
      );
    } catch (error) {
      console.error("Save Match Error:", error);
      showMessage(error.message || "Match save नहीं हुआ।");
    } finally {
      setSaving(false);
    }
  };

  // Update Match Status
  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setMessage("");

      const response = await fetch(
        `${API_BASE}/api/matches/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: getAdminHeaders(),
          body: JSON.stringify({
            status,
            ...(status === "Completed"
              ? { isPublicLiveScore: false }
              : {}),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update नहीं हुआ।");
      }

      await fetchMatches();

      showMessage(
        status === "Completed"
          ? "Match completed. Public Live Score is now OFF."
          : `Match status changed to ${status}.`,
      );
    } catch (error) {
      console.error("Update Status Error:", error);
      showMessage(error.message || "Status update failed.");
    } finally {
      setUpdatingId("");
    }
  };

  // Public Live Score ON / OFF
  const togglePublicLiveScore = async (match) => {
    if (match.status === "Completed") {
      showMessage("Completed match का Live Score public नहीं किया जा सकता।");
      return;
    }

    const nextValue = !match.isPublicLiveScore;

    try {
      setUpdatingPublicScoreId(match.id);
      setMessage("");

      const response = await fetch(
        `${API_BASE}/api/matches/${encodeURIComponent(match.id)}`,
        {
          method: "PUT",
          headers: getAdminHeaders(),
          body: JSON.stringify({
            isPublicLiveScore: nextValue,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Public Live Score permission update नहीं हुई।",
        );
      }

      await fetchMatches();

      showMessage(
        nextValue
          ? "Public Live Score is now ON."
          : "Public Live Score is now OFF.",
      );
    } catch (error) {
      console.error("Public Live Score Error:", error);
      showMessage(error.message || "Permission update failed.");
    } finally {
      setUpdatingPublicScoreId("");
    }
  };

  // Delete Match
  const deleteMatch = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this match?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setMessage("");

      const response = await fetch(
        `${API_BASE}/api/matches/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: getAdminHeaders(),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Match delete नहीं हुआ।");
      }

      setMatches((previous) => previous.filter((match) => match.id !== id));

      setInviteLinks((previous) => {
        const updated = { ...previous };
        delete updated[id];
        return updated;
      });

      setSubmissionsByMatch((previous) => {
        const updated = { ...previous };
        delete updated[id];
        return updated;
      });

      showMessage("Match deleted successfully.");
    } catch (error) {
      console.error("Delete Match Error:", error);
      showMessage(error.message || "Delete failed.");
    } finally {
      setDeletingId("");
    }
  };

  // Generate Opponent Team Registration Link
  const generateRegistrationLink = async (matchId) => {
    try {
      setGeneratingInviteId(matchId);
      setMessage("");

      const response = await fetch(
        `${API_BASE}/api/opponent-teams/invite/${encodeURIComponent(matchId)}`,
        {
          method: "POST",
          headers: getAdminHeaders(),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Registration link generate नहीं हुआ।",
        );
      }

      const invite =
        result.invite || result.data?.invite || result.data || result;

      const token = invite.token || invite.registrationToken || result.token;

      const link =
        invite.inviteLink ||
        invite.registrationLink ||
        invite.registrationUrl ||
        invite.url ||
        invite.link ||
        result.inviteLink ||
        result.registrationLink ||
        (token ? `${window.location.origin}/team-register/${token}` : "");

      if (!link) {
        console.error("Invite API response:", result);
        throw new Error(
          "Backend response में registration link नहीं मिला। Controller का response check करना होगा।",
        );
      }

      setInviteLinks((previous) => ({
        ...previous,
        [matchId]: link,
      }));

      showMessage("Registration link generated successfully!");
    } catch (error) {
      console.error("Registration Link Error:", error);
      showMessage(error.message || "Link generate failed.");
    } finally {
      setGeneratingInviteId("");
    }
  };

  // Copy Registration Link
  const copyRegistrationLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      showMessage("Registration link copied successfully!");
    } catch (error) {
      console.error("Copy Link Error:", error);
      showMessage("Link copy नहीं हुआ। Link को manually copy करें।");
    }
  };

  // Fetch opponent team submissions
  const fetchOpponentSubmissions = async (matchId) => {
    try {
      setLoadingSubmissionsId(matchId);

      const response = await fetch(
        `${API_BASE}/api/opponent-teams/match/${encodeURIComponent(matchId)}`,
        {
          headers: getAdminHeaders(),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Submissions load nahi hui.");
      }

      const list = Array.isArray(result)
        ? result
        : result.data || result.submissions || [];

      setSubmissionsByMatch((previous) => ({
        ...previous,
        [matchId]: list,
      }));
    } catch (error) {
      console.error("Fetch Opponent Submissions:", error);
      showMessage(error.message || "Opponent teams load nahi hui.");
    } finally {
      setLoadingSubmissionsId("");
    }
  };

  // Open / close opponent submissions panel
  const toggleOpponentSubmissions = async (matchId) => {
    if (openSubmissionMatchId === matchId) {
      setOpenSubmissionMatchId("");
      return;
    }

    setOpenSubmissionMatchId(matchId);
    await fetchOpponentSubmissions(matchId);
  };

  // Approve / reject opponent team
  const updateOpponentSubmission = async (submissionId, matchId, status) => {
    const confirmed = window.confirm(
      `Kya aap is team ko ${status} karna chahte hain?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingSubmissionId(submissionId);

      const response = await fetch(
        `${API_BASE}/api/opponent-teams/${encodeURIComponent(submissionId)}/status`,
        {
          method: "PATCH",
          headers: getAdminHeaders(),
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update nahi hua.");
      }

      showMessage(
        status === "Approved"
          ? "Opponent team approved successfully!"
          : "Opponent team rejected successfully!",
      );

      await fetchOpponentSubmissions(matchId);
    } catch (error) {
      console.error("Update Opponent Submission:", error);
      showMessage(error.message || "Status update failed.");
    } finally {
      setUpdatingSubmissionId("");
    }
  };

  // Quick Actions
  const quickActions = [
    {
      title: "Create Match",
      description: "Schedule a new cricket match",
      icon: CalendarDays,
      path: null,
      action: openCreateModal,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
    {
      title: "Manage Players",
      description: "Add and update team players",
      icon: Users,
      path: "/admin/players",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Select Playing XI",
      description: "Choose players for a match",
      icon: Target,
      path: "/admin/playing-xi",
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      title: "Live Scoring",
      description: "Open the live score console",
      icon: Radio,
      path: "/admin/live-scoring",
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    {
      title: "Tournaments",
      description: "Manage tournaments and points",
      icon: Trophy,
      path: "/admin/tournaments",
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      title: "Fixtures & Results",
      description: "Schedule tournament matches and results",
      icon: ClipboardList,
      path: "/admin/matches",
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-[#080a0f] text-white">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-[#0e1119] p-5 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <Link to="/admin" onClick={() => setMobileMenu(false)}>
              <p className="text-xl font-black">
                FEARLESS <span className="text-red-500">XI</span>
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                Admin Control Panel
              </p>
            </Link>

            <button
              onClick={() => setMobileMenu(false)}
              className="rounded-lg p-2 text-gray-400 hover:bg-white/5 lg:hidden"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-10">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-gray-600">
              Main Menu
            </p>

            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = item.path === "/admin";

                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    onClick={() => setMobileMenu(false)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-red-600/15 text-red-300"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                    {active && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-red-500" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-4">
            <Shield size={22} className="text-red-400" />
            <p className="mt-3 text-sm font-bold">Admin Access</p>
            <p className="mt-1 text-xs leading-5 text-gray-500">
              Manage your cricket team from one dashboard.
            </p>
          </div>

          <div className="mt-auto border-t border-white/10 pt-4">
            <p className="text-xs font-bold">Fearless Fighters XI</p>
            <p className="mt-1 text-[10px] text-gray-500">
              Play Fearless. Fight Till The End.
            </p>
          </div>
        </aside>

        {/* MOBILE OVERLAY */}
        {mobileMenu && (
          <button
            aria-label="Close menu"
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          />
        )}

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {/* HEADER */}
          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenu(true)}
                className="rounded-xl border border-white/10 p-2 lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Team Administration
                </p>
                <h1 className="mt-1 text-2xl font-black sm:text-3xl">
                  Dashboard
                </h1>
                <p className="mt-1 text-xs text-gray-500">
                  Manage matches and team activities.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={fetchMatches}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-3 text-sm font-bold text-gray-300 hover:bg-white/5 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                onClick={openCreateModal}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold shadow-lg shadow-red-950/30 transition hover:bg-red-500"
              >
                <Plus size={18} />
                Create Match
              </button>
            </div>
          </header>

          {/* API ERROR */}
          {apiError && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <div className="flex items-center gap-2 text-sm text-red-300">
                <AlertCircle size={19} />
                {apiError}
              </div>
              <button
                onClick={fetchMatches}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold hover:bg-red-500"
              >
                Try Again
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              {
                label: "Total Matches",
                value: stats.total,
                icon: Trophy,
                color: "text-blue-300",
                bg: "bg-blue-500/10",
              },
              {
                label: "Upcoming",
                value: stats.upcoming,
                icon: Clock3,
                color: "text-amber-300",
                bg: "bg-amber-500/10",
              },
              {
                label: "Live Matches",
                value: stats.live,
                icon: Activity,
                color: "text-red-300",
                bg: "bg-red-500/10",
              },
              {
                label: "Completed",
                value: stats.completed,
                icon: CheckCircle2,
                color: "text-emerald-300",
                bg: "bg-emerald-500/10",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-[#11141c] p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-gray-400">{item.label}</p>
                    <div className={`rounded-xl p-2 ${item.bg}`}>
                      <Icon size={18} className={item.color} />
                    </div>
                  </div>
                  <p className="mt-3 text-3xl font-black tabular-nums">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </section>

          {/* QUICK ACTIONS */}
          <section className="mt-8">
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                Quick Access
              </p>
              <h2 className="mt-1 text-xl font-black">Manage Your Team</h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {quickActions.map((item) => {
                const Icon = item.icon;

                const content = (
                  <>
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${item.bg}`}>
                        <Icon size={21} className={item.color} />
                      </div>
                      <ChevronRight
                        size={18}
                        className="text-gray-600 transition group-hover:translate-x-1 group-hover:text-white"
                      />
                    </div>
                    <h3 className="mt-4 text-sm font-black">{item.title}</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.description}
                    </p>
                  </>
                );

                const className =
                  "group rounded-2xl border border-white/10 bg-[#11141c] p-4 text-left transition hover:-translate-y-1 hover:border-red-500/30 hover:bg-[#151923]";

                return item.path ? (
                  <Link key={item.title} to={item.path} className={className}>
                    {content}
                  </Link>
                ) : (
                  <button
                    key={item.title}
                    onClick={item.action}
                    className={className}
                  >
                    {content}
                  </button>
                );
              })}
            </div>
          </section>

          {/* MATCH MANAGEMENT */}
          <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-4 sm:p-5">
              <div>
                <h2 className="text-lg font-black">Match Management</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Create, update and manage your fixtures.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search opponent..."
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-500"
                />
              </div>
            </div>

            {/* FILTERS */}
            <div className="flex gap-2 overflow-x-auto border-b border-white/10 px-4 py-3 sm:px-5">
              {["All", "Upcoming", "Live", "Completed"].map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition ${
                    filter === item
                      ? "bg-red-600 text-white"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* MATCH CARDS */}
            <div className="space-y-3 p-3 sm:p-5">
              {loading ? (
                <div className="py-12 text-center">
                  <RefreshCw
                    size={28}
                    className="mx-auto animate-spin text-red-500"
                  />
                  <p className="mt-3 text-sm text-gray-400">
                    Loading matches from MongoDB...
                  </p>
                </div>
              ) : filteredMatches.length === 0 ? (
                <div className="py-12 text-center">
                  <ClipboardList size={32} className="mx-auto text-gray-600" />
                  <p className="mt-3 font-bold text-gray-300">
                    No matches found
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Create a new match to get started.
                  </p>
                  <button
                    onClick={openCreateModal}
                    className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold hover:bg-red-500"
                  >
                    Create Match
                  </button>
                </div>
              ) : (
                filteredMatches.map((match) => (
                  <article
                    key={match.id}
                    className="rounded-xl border border-white/10 bg-[#0c0f16] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-black ${
                              statusStyles[match.status] ||
                              statusStyles.Upcoming
                            }`}
                          >
                            {match.status}
                          </span>
                          <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold text-gray-400">
                            {match.format}
                          </span>
                        </div>

                        <h3 className="mt-3 break-words text-lg font-black">
                          Fearless Fighters XI{" "}
                          <span className="text-red-400">vs</span>{" "}
                          {match.opponent}
                        </h3>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(match)}
                          title="Edit match"
                          className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:bg-white/10"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteMatch(match.id)}
                          disabled={deletingId === match.id}
                          title="Delete match"
                          className="rounded-lg border border-red-500/20 p-2 text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                        >
                          {deletingId === match.id ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-gray-400 sm:grid-cols-2">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {match.date} • {match.time}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={15} />
                        {match.venue}
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={15} />
                        Scorer: {match.scorer || "Not assigned"}
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={15} />
                        Playing XI: {match.battingXI?.length || 0} +{" "}
                        {match.bowlingXI?.length || 0} selected
                      </div>
                    </div>

                    {/* MATCH ACTIONS */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                      <div className="flex flex-wrap gap-2">
                        {["Upcoming", "Live", "Completed"].map((status) => (
                          <button
                            key={status}
                            onClick={() => updateStatus(match.id, status)}
                            disabled={
                              updatingId === match.id || match.status === status
                            }
                            className={`rounded-lg border px-3 py-2 text-[10px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              status === "Upcoming"
                                ? "border-amber-500/20 text-amber-300 hover:bg-amber-500/10"
                                : status === "Live"
                                  ? "border-red-500/20 text-red-300 hover:bg-red-500/10"
                                  : "border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/10"
                            }`}
                          >
                            {updatingId === match.id
                              ? "Updating..."
                              : status === "Live"
                                ? "Set Live"
                                : status}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/admin/playing-xi?matchId=${encodeURIComponent(
                            match.id,
                          )}`}
                          className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold text-gray-300 hover:bg-white/5"
                        >
                          <Target size={13} />
                          Select XI
                        </Link>

                        <button
                          onClick={() => generateRegistrationLink(match.id)}
                          disabled={generatingInviteId === match.id}
                          className="flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[10px] font-bold text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                        >
                          {generatingInviteId === match.id ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : (
                            <Link2 size={13} />
                          )}
                          {generatingInviteId === match.id
                            ? "Generating..."
                            : "Generate Registration Link"}
                        </button>

                        <span className="self-center text-[10px] text-gray-600">
                          ID: {match.id}
                        </span>

                        {/* PUBLIC LIVE SCORE ON / OFF */}
                        <button
                          onClick={() => togglePublicLiveScore(match)}
                          disabled={
                            updatingPublicScoreId === match.id ||
                            match.status === "Completed"
                          }
                          className={`flex items-center gap-1 rounded-lg border px-3 py-2 text-[10px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            match.isPublicLiveScore
                              ? "border-green-500/30 bg-green-500/10 text-green-300 hover:bg-green-500/20"
                              : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
                          }`}
                        >
                          {updatingPublicScoreId === match.id ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : match.isPublicLiveScore ? (
                            <Eye size={13} />
                          ) : (
                            <EyeOff size={13} />
                          )}

                          {updatingPublicScoreId === match.id
                            ? "Updating..."
                            : match.isPublicLiveScore
                              ? "Public Score ON"
                              : "Public Score OFF"}
                        </button>
                      </div>
                    </div>

                    {/* GENERATED REGISTRATION LINK */}
                    {inviteLinks[match.id] && (
                      <div className="mt-4 rounded-xl border border-green-500/20 bg-green-500/5 p-3">
                        <div className="mb-2 flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-green-400" />
                          <p className="text-xs font-bold text-green-400">
                            Opponent Registration Link
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            readOnly
                            value={inviteLinks[match.id]}
                            onFocus={(event) => event.target.select()}
                            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#090b10] px-3 py-2 text-xs text-gray-300 outline-none"
                          />

                          <button
                            onClick={() =>
                              copyRegistrationLink(inviteLinks[match.id])
                            }
                            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-500"
                          >
                            <Copy size={14} />
                            Copy Link
                          </button>

                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `Hello! Please register your team for our upcoming match with Fearless Fighters XI using this link: ${inviteLinks[match.id]}`,
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#128c4a] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f753e]"
                          >
                            <Users size={14} />
                            WhatsApp
                          </a>
                        </div>

                        <p className="mt-2 text-[10px] text-gray-500">
                          Share this unique link with the opponent team captain.
                        </p>
                      </div>
                    )}

                    {/* OPPONENT TEAM SUBMISSIONS */}
                    <div className="mt-4 border-t border-white/10 pt-3">
                      <button
                        onClick={() => toggleOpponentSubmissions(match.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-3 text-left hover:border-red-500/30"
                      >
                        <span className="flex items-center gap-2 text-xs font-bold text-gray-200">
                          <Users size={15} className="text-red-400" />
                          Opponent Team Submissions
                          {Array.isArray(submissionsByMatch[match.id]) && (
                            <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-red-300">
                              {submissionsByMatch[match.id].length}
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {openSubmissionMatchId === match.id
                            ? "Hide ▲"
                            : "View Submissions ▼"}
                        </span>
                      </button>

                      {openSubmissionMatchId === match.id && (
                        <div className="mt-3 space-y-3">
                          {loadingSubmissionsId === match.id ? (
                            <p className="p-5 text-center text-xs text-gray-400">
                              Loading submissions...
                            </p>
                          ) : !submissionsByMatch[match.id]?.length ? (
                            <div className="rounded-xl border border-dashed border-white/10 p-5 text-center">
                              <Users
                                size={22}
                                className="mx-auto text-gray-600"
                              />
                              <p className="mt-2 text-xs text-gray-400">
                                Abhi koi team submit nahi hui hai.
                              </p>
                            </div>
                          ) : (
                            submissionsByMatch[match.id].map((submission) => (
                              <div
                                key={submission._id}
                                className="rounded-xl border border-white/10 bg-[#090c12] p-4"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="font-black text-white">
                                    {submission.teamName}
                                  </h4>

                                  <span
                                    className={`rounded-full border px-3 py-1 text-[10px] font-bold ${
                                      submission.status === "Approved"
                                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                                        : submission.status === "Rejected"
                                          ? "border-red-500/20 bg-red-500/10 text-red-300"
                                          : "border-amber-500/20 bg-amber-500/10 text-amber-300"
                                    }`}
                                  >
                                    {submission.status || "Pending"}
                                  </span>
                                </div>

                                <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                                  <p className="text-gray-400">
                                    Captain:{" "}
                                    <b className="text-white">
                                      {submission.captain}
                                    </b>
                                  </p>
                                  <p className="text-gray-400">
                                    Vice-Captain:{" "}
                                    <b className="text-white">
                                      {submission.viceCaptain || "—"}
                                    </b>
                                  </p>
                                  <p className="text-gray-400">
                                    Wicketkeeper:{" "}
                                    <b className="text-white">
                                      {submission.wicketkeeper || "—"}
                                    </b>
                                  </p>
                                  <p className="text-gray-400">
                                    Contact:{" "}
                                    <b className="text-white">
                                      {submission.contactNumber || "—"}
                                    </b>
                                  </p>
                                </div>

                                <div className="mt-4">
                                  <p className="mb-2 text-[10px] font-bold uppercase text-gray-500">
                                    Players ({submission.players?.length || 0})
                                  </p>

                                  <div className="flex flex-wrap gap-2">
                                    {(submission.players || []).map(
                                      (player, index) => (
                                        <span
                                          key={`${submission._id}-${index}`}
                                          className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] text-gray-300"
                                        >
                                          {index + 1}. {player}
                                        </span>
                                      ),
                                    )}
                                  </div>
                                </div>

                                {submission.status === "Pending" && (
                                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                                    <button
                                      onClick={() =>
                                        updateOpponentSubmission(
                                          submission._id,
                                          match.id,
                                          "Approved",
                                        )
                                      }
                                      disabled={
                                        updatingSubmissionId === submission._id
                                      }
                                      className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                                    >
                                      {updatingSubmissionId === submission._id
                                        ? "Updating..."
                                        : "✓ Approve Team"}
                                    </button>

                                    <button
                                      onClick={() =>
                                        updateOpponentSubmission(
                                          submission._id,
                                          match.id,
                                          "Rejected",
                                        )
                                      }
                                      disabled={
                                        updatingSubmissionId === submission._id
                                      }
                                      className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                                    >
                                      ✕ Reject Team
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))
                          )}

                          <button
                            onClick={() => fetchOpponentSubmissions(match.id)}
                            disabled={loadingSubmissionsId === match.id}
                            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 hover:bg-white/5 disabled:opacity-50"
                          >
                            <RefreshCw
                              size={12}
                              className={`mr-2 inline ${
                                loadingSubmissionsId === match.id
                                  ? "animate-spin"
                                  : ""
                              }`}
                            />
                            Refresh Submissions
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          {/* FOOTER */}
          <p className="mt-6 text-center text-[10px] text-gray-600">
            Fearless Fighters XI • Admin Dashboard • MongoDB Connected
          </p>
        </main>
      </div>
            {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/80 p-2 sm:items-center sm:p-5">
          <div className="my-auto max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#141822] p-4 shadow-2xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Match Setup
                </p>
                <h2 className="mt-1 text-xl font-black">
                  {editingId ? "Edit Match" : "Create New Match"}
                </h2>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-xl bg-white/5 p-2 text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* OPPONENT TEAM */}
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Opponent Team *
                </label>
                <input
                  required
                  value={form.opponent}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      opponent: event.target.value,
                    })
                  }
                  placeholder="Enter opponent team name"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              {/* DATE AND TIME */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Match Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        date: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm text-white outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Match Time *
                  </label>
                  <input
                    required
                    type="time"
                    value={form.time}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        time: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm text-white outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* VENUE AND FORMAT */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Venue *
                  </label>
                  <input
                    required
                    value={form.venue}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        venue: event.target.value,
                      })
                    }
                    placeholder="Ground / Stadium name"
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Match Format
                  </label>
                  <select
                    value={form.format}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        format: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    <option value="T6">6 Over</option>
                    <option value="T8">8 Over</option>
                    <option value="T10">10 Over (T10)</option>
                    <option value="T12">12 Over</option>
                    <option value="T20">20 Over (T20)</option>
                    <option value="ODI">ODI</option>
                    <option value="Test">Test</option>
                  </select>
                </div>
              </div>

              {/* SCORER */}
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Assigned Scorer
                </label>
                <input
                  value={form.scorer}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      scorer: event.target.value,
                    })
                  }
                  placeholder="Enter scorer name"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              {/* FEARLESS PLAYING XI */}
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Fearless Fighters XI — Playing XI
                </label>
                <textarea
                  value={form.battingXI}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      battingXI: event.target.value,
                    })
                  }
                  rows={2}
                  placeholder="Player 1, Player 2, Player 3..."
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
                <p className="mt-1 text-[10px] text-gray-600">
                  Player names comma-separated. आप Playing XI पेज से भी चयन कर
                  सकते हैं।
                </p>
              </div>

              {/* OPPONENT PLAYING XI */}
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Opponent — Playing XI
                </label>
                <textarea
                  value={form.bowlingXI}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      bowlingXI: event.target.value,
                    })
                  }
                  rows={2}
                  placeholder="Opponent Player 1, Player 2..."
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              {/* FORM BUTTONS */}
              <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-gray-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-black hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <RefreshCw size={16} className="animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Match"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NOTIFICATION */}
      {message && (
        <div className="fixed bottom-5 left-1/2 z-[60] flex max-w-[90%] -translate-x-1/2 items-center gap-3 rounded-xl border border-white/10 bg-[#242936] px-4 py-3 text-center text-xs font-bold shadow-2xl">
          <span>{message}</span>
          <button
            onClick={() => setMessage("")}
            className="text-gray-400 hover:text-white"
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}