
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  Trophy,
  Users,
  ChevronRight,
  UserRound,
} from "lucide-react";

const links = [
  { name: "Home", path: "/" },
  { name: "Players", path: "/players" },
  { name: "Matches", path: "/matches" },
  { name: "Live Score", path: "/live-score" },
  { name: "Tournaments", path: "/tournaments" },
  { name: "Gallery", path: "/gallery" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `relative whitespace-nowrap py-2 text-sm font-semibold transition-all duration-300
    ${
      isActive
        ? "text-red-600 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-red-600"
        : "text-gray-600 hover:text-red-600"
    }`;

  const closeMenu = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* BRAND */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-600/20 transition duration-300 group-hover:rotate-6 group-hover:scale-105">
            <Trophy size={23} strokeWidth={2.3} />
          </div>

          <div>
            <h1 className="text-sm font-black tracking-wide text-gray-950 sm:text-base">
              FEARLESS FIGHTERS
            </h1>
            <p className="mt-0.5 text-[9px] font-extrabold tracking-[3.5px] text-red-600 sm:text-[10px]">
              XI CRICKET CLUB
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <UserRound size={17} />
            Player Portal
          </Link>

          <Link
            to="/join-our-team"
            className="group inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:bg-red-700 hover:shadow-lg hover:shadow-red-600/30"
          >
            <Users size={17} />
            Join Our Team
            <ChevronRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-800 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      <div
        className={`grid overflow-hidden transition-all duration-300 ease-in-out lg:hidden ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <div className="border-t border-gray-100 bg-white px-5 pb-6 pt-4">
            <nav className="flex flex-col">
              {links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center justify-between border-b border-gray-100 py-3.5 text-sm font-semibold transition ${
                      isActive
                        ? "text-red-600"
                        : "text-gray-700 hover:text-red-600"
                    }`
                  }
                >
                  {link.name}
                  <ChevronRight size={16} className="text-gray-400" />
                </NavLink>
              ))}
            </nav>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 py-3 text-sm font-bold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
              >
                <UserRound size={17} />
                Player Portal
              </Link>

              <Link
                to="/join-our-team"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <Users size={17} />
                Join Team
              </Link>
            </div>

            <p className="mt-5 text-center text-[10px] font-bold tracking-[2px] text-gray-400">
              FEARLESS FIGHTERS XI · ONE TEAM ONE DREAM
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
