
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  UserRound,
  Shield,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function PlayerCard({ player }) {
  const roleColors = {
    Batsman: "text-amber-400 border-amber-400/30 bg-amber-400/10",
    Bowler: "text-cyan-400 border-cyan-400/30 bg-cyan-400/10",
    "All Rounder":
      "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    Wicketkeeper:
      "text-purple-400 border-purple-400/30 bg-purple-400/10",
  };

  const roleStyle =
    roleColors[player.role] ||
    "text-red-400 border-red-400/30 bg-red-400/10";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 35, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      whileHover={{
        y: -10,
        transition: { duration: 0.3 },
      }}
      transition={{
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative isolate"
    >
      {/* Animated glow */}
      <div className="absolute -inset-[1px] rounded-[25px] bg-gradient-to-br from-red-600/0 via-red-500/0 to-red-600/0 opacity-0 blur-md transition duration-500 group-hover:from-red-600/50 group-hover:via-red-500/20 group-hover:to-orange-500/40 group-hover:opacity-100" />

      <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#11141c] transition duration-500 group-hover:border-red-500/40 group-hover:shadow-[0_20px_60px_rgba(220,38,38,0.15)]">

        {/* PLAYER IMAGE */}
        <div className="relative h-[310px] overflow-hidden bg-gradient-to-br from-[#25202a] via-[#171923] to-[#090a0e]">

          {/* Background decoration */}
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-red-500/10 transition duration-700 group-hover:scale-125 group-hover:border-red-500/30" />

          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/5" />

          {player.photo ? (
            <motion.img
              src={player.photo}
              alt={player.name}
              loading="lazy"
              className="relative z-[1] h-full w-full object-cover object-top"
              whileHover={{ scale: 1.09 }}
              transition={{ duration: 0.7 }}
            />
          ) : (
            <div className="relative flex h-full flex-col items-center justify-center">
              <div className="absolute h-44 w-44 rounded-full bg-red-600/10 blur-3xl transition duration-500 group-hover:bg-red-600/20" />

              <UserRound
                size={100}
                strokeWidth={0.8}
                className="relative text-white/20 transition duration-500 group-hover:scale-110 group-hover:text-red-500/50"
              />

              <span className="relative mt-4 text-[9px] font-bold tracking-[4px] text-gray-600">
                PLAYER PROFILE
              </span>
            </div>
          )}

          {/* Image overlay */}
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#090a0e] via-[#090a0e]/10 to-black/20 pointer-events-none" />

          {/* Jersey Number */}
          <div className="absolute right-4 top-3 z-[3]">
            <motion.span
              className="block text-7xl font-black italic tracking-tighter text-white/15 transition duration-500 group-hover:text-red-500/30"
              whileHover={{ scale: 1.1 }}
            >
              {String(player.jersey || "00").padStart(2, "0")}
            </motion.span>
          </div>

          {/* Role badge */}
          <div className="absolute left-4 top-4 z-[3]">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-[9px] font-black tracking-widest backdrop-blur-md ${roleStyle}`}
            >
              <Shield size={12} />
              {player.role?.toUpperCase()}
            </span>
          </div>

          {/* Bottom player information */}
          <div className="absolute bottom-0 left-0 right-0 z-[3] p-5">
            {player.badge && (
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-md border border-yellow-400/20 bg-yellow-400/10 px-2.5 py-1 text-[9px] font-black tracking-widest text-yellow-400">
                <Trophy size={11} />
                {player.badge}
              </div>
            )}

            <p className="text-[9px] font-bold tracking-[3px] text-red-400">
              FEARLESS FIGHTERS XI
            </p>

            <h3 className="mt-1 text-2xl font-black uppercase leading-tight tracking-tight text-white sm:text-3xl">
              {player.name}
            </h3>

            <p className="mt-2 text-xs font-medium text-gray-400">
              {player.position || player.role}
            </p>
          </div>
        </div>

        {/* CARD FOOTER */}
        <div className="relative flex items-center justify-between gap-3 p-5">

          <div>
            <p className="text-[9px] font-bold tracking-[2px] text-gray-600">
              JERSEY NUMBER
            </p>

            <p className="mt-1 text-2xl font-black text-white">
              #{String(player.jersey || "00").padStart(2, "0")}
            </p>
          </div>

          <Link
            to={`/players/${player.id}`}
            className="group/link inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-black text-red-400 transition duration-300 hover:border-red-500 hover:bg-red-600 hover:text-white"
          >
            VIEW PROFILE
            <ArrowUpRight
              size={16}
              className="transition duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1"
            />
          </Link>
        </div>

        {/* Bottom accent */}
        <div className="h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-red-600 via-orange-400 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
      </div>
    </motion.article>
  );
}
