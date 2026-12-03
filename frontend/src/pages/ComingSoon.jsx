
import { Link } from "react-router-dom";
import { ArrowLeft, Trophy } from "lucide-react";

export default function ComingSoon({ title, subtitle }) {
  return (
    <section className="flex min-h-[65vh] items-center justify-center px-5 py-20">
      <div className="max-w-xl text-center">
        <Trophy size={55} className="mx-auto text-red-600" />

        <p className="mt-6 text-xs font-bold tracking-[4px] text-red-600">
          FEARLESS FIGHTERS XI
        </p>

        <h1 className="mt-4 text-4xl font-black text-gray-900">
          {title}
        </h1>

        <p className="mt-4 text-gray-500">
          {subtitle}
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 font-bold text-white"
        >
          <ArrowLeft size={17} /> Back to Home
        </Link>
      </div>
    </section>
  );
}
