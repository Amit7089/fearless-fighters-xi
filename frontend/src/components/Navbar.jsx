
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Trophy } from "lucide-react";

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
    `text-sm font-medium transition ${
      isActive ? "text-red-600" : "text-gray-600 hover:text-red-600"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white">
            <Trophy size={23} />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-wide text-gray-900">
              FEARLESS FIGHTERS
            </h1>
            <p className="text-[10px] font-bold tracking-[3px] text-red-600">
              XI CRICKET CLUB
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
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

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="text-sm font-semibold text-gray-700 hover:text-red-600"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
          >
            Join Team
          </Link>
        </div>

        <button
          className="text-gray-900 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-200 bg-white px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-5">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setOpen(false)}
                className={linkClass}
              >
                {link.name}
              </NavLink>
            ))}

            <div className="flex gap-3 border-t border-gray-100 pt-5">
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-lg border border-gray-300 py-3 text-center text-sm font-bold"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-lg bg-red-600 py-3 text-center text-sm font-bold text-white"
              >
                Join Team
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
