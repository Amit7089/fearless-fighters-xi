
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Camera,
  UserRound,
  Shield,
  Trophy,
  Filter,
  ArrowLeft,
  Eye,
} from "lucide-react";

export const PLAYERS_STORAGE_KEY = "ffxi-players-v1";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const roles = [
  "All",
  "Batsman",
  "Bowler",
  "All Rounder",
  "Wicketkeeper",
];

const emptyForm = {
  name: "",
  jersey: "",
  role: "Batsman",
  position: "",
  battingStyle: "Right Hand",
  bowlingStyle: "Not Applicable",
  photo: "",
};

function normalizePlayer(player, index = 0) {
  return {
    ...player,
    id: String(player._id || player.id || `ff-${index + 1}`),
    name: player.name || `Player ${index + 1}`,
    jersey: player.jersey ?? player.jerseyNumber ?? "",
    role: player.role || "Batsman",
    position: player.position || "",
    battingStyle: player.battingStyle || "Right Hand",
    bowlingStyle: player.bowlingStyle || "Not Applicable",
    photo: player.photo || player.image || "",
  };
}

export default function PlayerManagement() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [activeRole, setActiveRole] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [viewPlayer, setViewPlayer] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState("");

  const fileRef = useRef(null);

  const showNotice = (message) => {
    setNotice(message);
  };

  // Load players from MongoDB
  const fetchPlayers = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/players`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Players load nahi hue.");
      }

      setPlayers(
        (data.players || []).map((player, index) =>
          normalizePlayer(player, index)
        )
      );
    } catch (error) {
      console.error("Players loading error:", error);
      showNotice(
        error.message || "Backend se connection nahi ho paya."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  // Search and role filter
  const filteredPlayers = useMemo(() => {
    return players.filter((player) => {
      const q = search.toLowerCase().trim();

      const matchesSearch =
        player.name.toLowerCase().includes(q) ||
        String(player.jersey).includes(q);

      const matchesRole =
        activeRole === "All" || player.role === activeRole;

      return matchesSearch && matchesRole;
    });
  }, [players, search, activeRole]);

  // Dashboard stats
  const stats = useMemo(
    () => ({
      total: players.length,
      batsmen: players.filter((p) => p.role === "Batsman").length,
      bowlers: players.filter((p) => p.role === "Bowler").length,
      allRounders: players.filter(
        (p) => p.role === "All Rounder"
      ).length,
      keepers: players.filter(
        (p) => p.role === "Wicketkeeper"
      ).length,
    }),
    [players]
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (player) => {
    setEditingId(player.id);

    setForm({
      ...emptyForm,
      ...player,
      jersey: String(player.jersey),
    });

    setModalOpen(true);
  };

  // Player photo
  const handlePhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showNotice("Kripya sahi image file select karein.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      showNotice("Photo 1 MB se chhoti honi chahiye.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        photo: String(reader.result || ""),
      }));
    };

    reader.readAsDataURL(file);
  };

  // Add or Update Player
  const handleSave = async (event) => {
    event.preventDefault();

    const jerseyNumber = Number(form.jersey);

    if (
      !form.name.trim() ||
      form.jersey === "" ||
      !Number.isInteger(jerseyNumber) ||
      jerseyNumber < 0
    ) {
      showNotice("Player ka naam aur sahi Jersey Number bharein.");
      return;
    }

    const duplicate = players.some(
      (p) =>
        Number(p.jersey) === jerseyNumber &&
        p.id !== editingId
    );

    if (duplicate) {
      showNotice("Yeh Jersey Number pehle se use ho raha hai.");
      return;
    }

    const playerData = {
      name: form.name.trim(),
      jersey: jerseyNumber,
      role: form.role,
      position: form.position,
      battingStyle: form.battingStyle,
      bowlingStyle: form.bowlingStyle,
      photo: form.photo,
    };

    try {
      setSaving(true);

      const url = editingId
        ? `${API_BASE}/api/players/${editingId}`
        : `${API_BASE}/api/players`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(playerData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Player save nahi hua.");
      }

      const savedPlayer = normalizePlayer(data.player);

      setPlayers((prev) =>
        editingId
          ? prev.map((p) =>
              p.id === editingId ? savedPlayer : p
            )
          : [savedPlayer, ...prev]
      );

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);

      showNotice(
        editingId
          ? "Player MongoDB mein update ho gaya!"
          : "Naya Player MongoDB mein save ho gaya!"
      );
    } catch (error) {
      console.error("Player save error:", error);
      showNotice(error.message || "Player save nahi ho paya.");
    } finally {
      setSaving(false);
    }
  };

  // Delete Player
  const deletePlayer = async (player) => {
    if (
      !window.confirm(
        `${player.name} ko team se delete karna chahte hain?`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/api/players/${player.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Player delete nahi hua.");
      }

      setPlayers((prev) =>
        prev.filter((p) => p.id !== player.id)
      );

      if (viewPlayer?.id === player.id) {
        setViewPlayer(null);
      }

      showNotice("Player MongoDB se delete ho gaya!");
    } catch (error) {
      console.error("Player delete error:", error);
      showNotice(error.message || "Player delete nahi ho paya.");
    }
  };

  // Role colors
  const roleColor = (role) => {
    if (role === "Batsman") {
      return "text-amber-300 bg-amber-500/10 border-amber-500/20";
    }

    if (role === "Bowler") {
      return "text-blue-300 bg-blue-500/10 border-blue-500/20";
    }

    if (role === "All Rounder") {
      return "text-emerald-300 bg-emerald-500/10 border-emerald-500/20";
    }

    return "text-purple-300 bg-purple-500/10 border-purple-500/20";
  };

  return (
    <div className="min-h-screen bg-[#080a0f] px-3 py-5 text-white sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              to="/admin"
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to Admin Dashboard
            </Link>

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-red-400">
              <Users size={15} />
              Team Administration
            </div>

            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              Player <span className="text-red-500">Management</span>
            </h1>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Manage squad, player profiles and jersey numbers.
            </p>
          </div>

          <button
            onClick={openAdd}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-black hover:bg-red-500"
          >
            <Plus size={18} />
            Add Player
          </button>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {[
            {
              label: "Total Players",
              value: stats.total,
              icon: Users,
              color: "text-white",
            },
            {
              label: "Batsmen",
              value: stats.batsmen,
              icon: Trophy,
              color: "text-amber-300",
            },
            {
              label: "Bowlers",
              value: stats.bowlers,
              icon: Shield,
              color: "text-blue-300",
            },
            {
              label: "All Rounders",
              value: stats.allRounders,
              icon: Filter,
              color: "text-emerald-300",
            },
            {
              label: "Wicketkeepers",
              value: stats.keepers,
              icon: UserRound,
              color: "text-purple-300",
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

                  <Icon
                    size={17}
                    className={item.color}
                  />
                </div>

                <p className="mt-3 text-2xl font-black">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Search and Filters */}
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
          <div className="space-y-4 border-b border-white/10 p-4 sm:p-5">
            <div>
              <h2 className="font-black">Team Squad</h2>

              <p className="mt-1 text-xs text-gray-500">
                {loading
                  ? "Loading players..."
                  : `${filteredPlayers.length} player(s) displayed`}
              </p>
            </div>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by player name or jersey number..."
                className="w-full rounded-xl border border-white/10 bg-[#090b10] py-3 pl-10 pr-4 text-sm outline-none focus:border-red-500"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setActiveRole(role)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold ${
                    activeRole === role
                      ? "bg-red-600 text-white"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Player Cards */}
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {loading ? (
              <div className="col-span-full py-14 text-center text-gray-400">
                Loading players from database...
              </div>
            ) : filteredPlayers.length === 0 ? (
              <div className="col-span-full py-14 text-center">
                <Users
                  size={35}
                  className="mx-auto text-gray-600"
                />

                <p className="mt-3 font-bold text-gray-300">
                  No players found
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Try another search or add a player.
                </p>
              </div>
            ) : (
              filteredPlayers.map((player) => (
                <article
                  key={player.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c0f16] transition hover:border-red-500/30"
                >
                  <div className="flex items-center gap-4 p-4">
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#242936] to-[#10131b]">
                      {player.photo ? (
                        <img
                          src={player.photo}
                          alt={player.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound
                          size={34}
                          className="text-gray-500"
                        />
                      )}

                      <span className="absolute bottom-0 right-0 rounded-tl-lg bg-red-600 px-2 py-1 text-[10px] font-black">
                        #{player.jersey}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-black">
                        {player.name}
                      </h3>

                      <p className="mt-1 truncate text-xs text-gray-500">
                        {player.position || "Team Player"}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${roleColor(
                          player.role
                        )}`}
                      >
                        {player.role}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
                    <button
                      onClick={() => setViewPlayer(player)}
                      className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white"
                    >
                      <Eye size={15} />
                      View
                    </button>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(player)}
                        title="Edit player"
                        className="rounded-lg border border-white/10 p-2 text-gray-300 hover:bg-white/10"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        onClick={() => deletePlayer(player)}
                        title="Delete player"
                        className="rounded-lg border border-red-500/20 p-2 text-red-300 hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <p className="mt-5 text-center text-[10px] text-gray-600">
          Fearless Fighters XI • Player Management • MongoDB Database
        </p>
      </div>

      {/* Add / Edit Player Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/80 p-2 sm:items-center sm:p-5">
          <div className="my-auto max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151923] p-4 shadow-2xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Squad Management
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {editingId ? "Edit Player" : "Add New Player"}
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
              {/* Player Photo */}
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#090b10]">
                  {form.photo ? (
                    <img
                      src={form.photo}
                      alt="Player preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound
                      size={38}
                      className="text-gray-600"
                    />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="mt-3 flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs font-bold text-gray-300 hover:bg-white/5"
                >
                  <Camera size={15} />
                  Upload Player Photo
                </button>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                  className="hidden"
                />

                <p className="mt-2 text-[10px] text-gray-600">
                  Image limit: 1 MB
                </p>

                {form.photo && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        photo: "",
                      }))
                    }
                    className="mt-2 text-xs text-red-400"
                  >
                    Remove photo
                  </button>
                )}
              </div>

              {/* Player Name */}
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Player Name *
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
                  placeholder="Enter full player name"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              {/* Jersey and Role */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Jersey Number *
                  </label>

                  <input
                    required
                    type="number"
                    min="0"
                    value={form.jersey}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        jersey: e.target.value,
                      })
                    }
                    placeholder="e.g. 18"
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Player Role
                  </label>

                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        role: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    {roles
                      .filter((r) => r !== "All")
                      .map((role) => (
                        <option key={role}>{role}</option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Position */}
              <div>
                <label className="mb-2 block text-xs font-bold text-gray-400">
                  Position / Speciality
                </label>

                <input
                  value={form.position}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      position: e.target.value,
                    })
                  }
                  placeholder="e.g. Opening Batsman"
                  className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              {/* Batting and Bowling Style */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Batting Style
                  </label>

                  <select
                    value={form.battingStyle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        battingStyle: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    <option>Right Hand</option>
                    <option>Left Hand</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-400">
                    Bowling Style
                  </label>

                  <select
                    value={form.bowlingStyle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        bowlingStyle: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    {[
                      "Not Applicable",
                      "Right Arm Fast",
                      "Left Arm Fast",
                      "Right Arm Medium",
                      "Left Arm Medium",
                      "Right Arm Off Spin",
                      "Right Arm Leg Spin",
                      "Left Arm Orthodox",
                      "Left Arm Wrist Spin",
                    ].map((style) => (
                      <option key={style}>{style}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-gray-300 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-red-600 px-6 py-3 text-sm font-black hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Add Player"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Player Details Modal */}
      {viewPlayer && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 sm:items-center">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151923] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-black">Player Profile</h2>

              <button
                onClick={() => setViewPlayer(null)}
                className="rounded-lg bg-white/5 p-2 text-gray-400"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col items-center border-b border-white/10 pb-5 text-center">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#090b10]">
                {viewPlayer.photo ? (
                  <img
                    src={viewPlayer.photo}
                    alt={viewPlayer.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={44}
                    className="text-gray-500"
                  />
                )}
              </div>

              <h3 className="mt-3 text-xl font-black">
                {viewPlayer.name}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Fearless Fighters XI
              </p>

              <span
                className={`mt-3 rounded-full border px-3 py-1 text-xs font-bold ${roleColor(
                  viewPlayer.role
                )}`}
              >
                {viewPlayer.role}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                ["Jersey Number", `#${viewPlayer.jersey}`],
                ["Position", viewPlayer.position || "—"],
                ["Batting Style", viewPlayer.battingStyle],
                ["Bowling Style", viewPlayer.bowlingStyle],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-white/[0.04] p-3"
                >
                  <p className="text-[10px] text-gray-500">
                    {label}
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setViewPlayer(null);
                openEdit(viewPlayer);
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-bold hover:bg-red-500"
            >
              <Pencil size={16} />
              Edit Player
            </button>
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
