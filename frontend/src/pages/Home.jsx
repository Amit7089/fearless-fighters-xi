
import { motion } from "framer-motion";
import {
  Trophy, Users, Target, ArrowUpRight, ArrowRight,
  CalendarDays, MapPin, Zap, Shield, Activity
} from "lucide-react";
import { Link } from "react-router-dom";

const players = [
  { name: "Player One", role: "Captain · Batsman", no: "07", score: "BATSMAN" },
  { name: "Player Two", role: "Fast Bowler", no: "18", score: "BOWLER" },
  { name: "Player Three", role: "All Rounder", no: "10", score: "ALL ROUNDER" },
  { name: "Player Four", role: "Wicket Keeper", no: "21", score: "KEEPER" },
  { name: "Player Five", role: "Batsman", no: "45", score: "BATSMAN" },
  { name: "Player Six", role: "Spin Bowler", no: "12", score: "BOWLER" },
];

const matches = [
  { opponent: "Rival Warriors", date: "COMING SOON", type: "Friendly Match", status: "UPCOMING" },
  { opponent: "Royal Strikers", date: "COMING SOON", type: "League Match", status: "UPCOMING" },
  { opponent: "Village Champions", date: "COMING SOON", type: "Tournament", status: "UPCOMING" },
];

const stats = [
  { label: "TOTAL PLAYERS", value: "00", icon: Users },
  { label: "MATCHES PLAYED", value: "00", icon: Target },
  { label: "TOTAL VICTORIES", value: "00", icon: Trophy },
  { label: "TOURNAMENTS", value: "00", icon: Activity },
];

const reveal = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

function Heading({ label, title, description }) {
  return (
    <div className="mb-10">
      <p className="mb-3 text-xs font-bold tracking-[4px] text-red-500">
        {label}
      </p>
      <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
        {title}
      </h2>
      <p className="mt-3 text-sm text-gray-400">{description}</p>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#08090d] text-white">

      {/* HERO */}
      <section className="relative min-h-[650px] overflow-hidden border-b border-white/10">
        <div className="hero-glow absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#08090d_0%,rgba(8,9,13,.92)_42%,rgba(8,9,13,.2)_100%)]" />

        <div className="absolute right-[-10%] top-10 h-[450px] w-[450px] rounded-full border border-red-500/10" />
        <div className="absolute right-[-5%] top-20 h-[350px] w-[350px] rounded-full border border-red-500/10" />

        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={reveal}
          >
            <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
              <span className="text-[10px] font-bold tracking-[3px] text-red-400">
                OFFICIAL CRICKET CLUB
              </span>
            </div>

            <h1 className="text-5xl font-black leading-[1.05] tracking-tight sm:text-7xl">
              PLAY
              <span className="block text-red-500">FEARLESS.</span>
              FIGHT
              <span className="block">TILL THE END<span className="text-red-500">.</span></span>
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-8 text-gray-400 sm:text-base">
              एक टीम, एक सपना, एक जुनून।

              <br />
              Welcome to Fearless Fighters XI. We don't just play
              cricket, we live every moment of the game.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/players"
                className="group flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-bold shadow-lg shadow-red-600/20 transition duration-300 hover:-translate-y-1 hover:bg-red-500"
              >
                Explore Our Team
                <ArrowUpRight size={18} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>

              <Link
                to="/matches"
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-7 py-4 text-sm font-bold transition hover:border-red-500/50 hover:bg-white/10"
              >
                Match Center <ArrowRight size={17} />
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-4">
              <div className="h-px w-12 bg-red-500" />
              <p className="text-[10px] font-bold tracking-[3px] text-gray-500">
                PLAY FEARLESS · STAY UNITED
              </p>
            </div>
          </motion.div>

          {/* CLUB EMBLEM */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1 }}
            className="relative mx-auto flex w-full max-w-md items-center justify-center"
          >
            <div className="emblem-ring flex h-72 w-72 items-center justify-center rounded-full border border-red-500/30 bg-gradient-to-br from-red-500/10 via-[#17151b] to-black shadow-[0_0_100px_rgba(220,38,38,0.12)] sm:h-96 sm:w-96">
              <div className="flex h-[80%] w-[80%] flex-col items-center justify-center rounded-full border border-yellow-500/20 bg-[#101116]">
                <Trophy size={70} className="mb-5 text-yellow-500" strokeWidth={1.2} />
                <h2 className="text-5xl font-black tracking-tighter sm:text-6xl">
                  FF<span className="text-red-500">XI</span>
                </h2>
                <p className="mt-4 text-[9px] font-bold tracking-[4px] text-gray-400">
                  FEARLESS FIGHTERS
                </p>
                <div className="mt-5 h-1 w-16 rounded-full bg-red-600" />
              </div>
            </div>
            <div className="absolute -bottom-4 right-2 rounded-xl border border-white/10 bg-[#17191e] px-5 py-3 shadow-xl">
              <p className="text-[9px] tracking-[3px] text-gray-500">OUR IDENTITY</p>
              <p className="mt-1 text-xs font-black text-white">ONE TEAM. ONE DREAM.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-white/10 bg-[#0e1016]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-7 px-5 py-12 lg:grid-cols-4">
          {stats.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group flex items-center gap-4"
              >
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
                  <Icon size={23} />
                </div>
                <div>
                  <h3 className="text-3xl font-black">{item.value}</h3>
                  <p className="mt-1 text-[9px] font-bold tracking-wider text-gray-500 sm:text-[10px]">
                    {item.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ABOUT */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-2 lg:items-center">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <p className="mb-4 text-xs font-bold tracking-[4px] text-red-500">
            ABOUT OUR CLUB
          </p>
          <h2 className="text-4xl font-black leading-tight sm:text-5xl">
            MORE THAN A TEAM.
            <span className="block text-red-500">WE ARE FAMILY.</span>
          </h2>
          <p className="mt-7 max-w-xl text-sm leading-8 text-gray-400">
            Fearless Fighters XI सिर्फ एक टीम नहीं, एक परिवार है।
            हमारा लक्ष्य स्थानीय खिलाड़ियों को एक मंच देना और
            क्रिकेट के प्रति जुनून को आगे बढ़ाना है।
          </p>
          <p className="mt-4 text-sm leading-8 text-gray-400">
            We believe in discipline, teamwork, sportsmanship
            and never giving up.
          </p>
          <Link to="/players" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-red-500">
            Discover Our Club <ArrowRight size={18} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Shield, title: "TEAM SPIRIT", hindi: "एकता हमारी ताकत" },
            { icon: Zap, title: "PASSION", hindi: "जुनून हमारा हथियार" },
            { icon: Trophy, title: "VICTORY", hindi: "जीत हमारा लक्ष्य" },
            { icon: Target, title: "DISCIPLINE", hindi: "अनुशासन हमारी पहचान" },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                whileHover={{ y: -7 }}
                className={`rounded-2xl border border-white/10 bg-[#11141b] p-6 transition hover:border-red-500/40 ${i % 2 === 1 ? "mt-8" : ""}`}
              >
                <Icon size={30} className="text-red-500" />
                <h3 className="mt-7 text-sm font-black">{item.title}</h3>
                <p className="mt-2 text-xs text-gray-500">{item.hindi}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* INFINITE PLAYER CAROUSEL */}
      <section className="overflow-hidden border-y border-white/10 bg-[#101218] py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-bold tracking-[4px] text-red-500">THE SQUAD</p>
              <h2 className="mt-3 text-4xl font-black">OUR FIGHTERS<span className="text-red-500">.</span></h2>
              <p className="mt-3 text-sm text-gray-500">Meet the players. जानिए हमारे खिलाड़ियों को।</p>
            </div>
            <Link to="/players" className="text-sm font-bold text-red-500">
              View Full Squad <ArrowUpRight size={17} className="inline" />
            </Link>
          </div>
        </div>

        <div className="player-marquee">
          <div className="player-track">
            {[...players, ...players].map((player, i) => (
              <div
                key={`${player.no}-${i}`}
                className="player-marquee-card group"
              >
                <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-t-2xl bg-gradient-to-br from-[#27232b] to-[#111319]">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,.18),transparent_65%)]" />
                  <Users size={75} className="relative text-white/20 transition duration-500 group-hover:scale-125 group-hover:text-red-500/50" />
                  <span className="absolute bottom-1 right-4 text-7xl font-black text-white/[0.06]">
                    {player.no}
                  </span>
                  <span className="absolute left-4 top-4 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-[9px] font-bold tracking-widest text-red-400">
                    {player.score}
                  </span>
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="font-black text-white">{player.name}</h3>
                    <p className="mt-2 text-xs text-gray-500">{player.role}</p>
                  </div>
                  <span className="text-3xl font-black text-red-500">{player.no}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-8 text-center text-[10px] tracking-[3px] text-gray-600">
          OUR TEAM · OUR PRIDE · OUR FIGHT
        </p>
      </section>

      {/* MATCH CARDS */}
      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[4px] text-red-500">MATCH CENTER</p>
            <h2 className="mt-3 text-4xl font-black">UPCOMING MATCHES<span className="text-red-500">.</span></h2>
            <p className="mt-3 text-sm text-gray-500">आने वाले मुकाबले</p>
          </div>
          <Link to="/matches" className="text-sm font-bold text-red-500">
            All Matches <ArrowRight size={17} className="inline" />
          </Link>
        </div>

        <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 premium-scroll">
          {matches.map((match, i) => (
            <motion.div
              key={match.opponent}
              whileHover={{ y: -7 }}
              className="min-w-[280px] flex-1 snap-start rounded-2xl border border-white/10 bg-[#11141b] p-6 sm:min-w-[340px]"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-red-500/10 px-3 py-2 text-[9px] font-bold tracking-widest text-red-400">
                  {match.status}
                </span>
                <span className="text-xs text-gray-600">MATCH 0{i + 1}</span>
              </div>

              <div className="my-8 flex items-center justify-between gap-3 text-center">
                <div className="min-w-0 flex-1">
                  <Trophy size={33} className="mx-auto text-red-500" />
                  <p className="mt-3 text-xs font-black">FF XI</p>
                </div>
                <span className="text-xl font-black text-gray-600">VS</span>
                <div className="min-w-0 flex-1">
                  <Shield size={33} className="mx-auto text-gray-500" />
                  <p className="mt-3 truncate text-xs font-bold">{match.opponent}</p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="text-xs text-gray-400">{match.type}</p>
                <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                  <CalendarDays size={15} /> {match.date}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mt-2 text-center text-[10px] text-gray-600">
          Swipe or scroll horizontally to explore matches
        </p>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-5 pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-red-500/20 bg-[#171116] px-7 py-16 sm:px-14">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-red-600/15 blur-[90px]" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-bold tracking-[4px] text-red-500">JOIN THE FAMILY</p>
            <h2 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
              YOUR GAME.
              <span className="block text-red-500">YOUR MOMENT.</span>
            </h2>
            <p className="mt-5 text-sm leading-7 text-gray-400">
              क्रिकेट खेलने का जुनून है? हमारे साथ जुड़िए।
              Become a part of Fearless Fighters XI.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-bold text-white transition hover:bg-red-500"
            >
              Join Our Team <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
