
import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-3">

        <div>
          <div className="flex items-center gap-3">
            <Trophy className="text-red-600" size={30} />
            <h2 className="font-black text-gray-900">
              FEARLESS FIGHTERS XI
            </h2>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-7 text-gray-500">
            एक टीम, एक सपना, एक जुनून।
            Play Fearless. Fight Till The End.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-gray-900">Quick Links</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
            <Link to="/players">Our Players</Link>
            <Link to="/matches">Matches</Link>
            <Link to="/live-score">Live Score</Link>
            <Link to="/tournaments">Tournaments</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-gray-900">Our Club</h3>
          <p className="mt-4 text-sm leading-7 text-gray-500">
            हमारी टीम का उद्देश्य स्थानीय क्रिकेट प्रतिभाओं
            को एक मंच प्रदान करना है।
          </p>
        </div>

      </div>

      <div className="border-t border-gray-100 px-5 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Fearless Fighters XI. All Rights Reserved.
      </div>
    </footer>
  );
}
