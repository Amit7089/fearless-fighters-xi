
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Trophy,
  Shield,
  Users,
  Target,
  Zap,
  Award,
  CheckCircle2,
  UserRound,
  Phone,
  MapPin,
  CalendarDays,
  ChevronRight,
  MessageCircle,
} from "lucide-react";

const WHATSAPP_NUMBER = "917089030657";

const roles = [
  "Batsman",
  "Bowler",
  "All-Rounder",
  "Wicket Keeper",
];

const benefits = [
  {
    icon: Trophy,
    title: "Competitive Cricket",
    description:
      "Play competitive matches and showcase your cricket talent.",
  },
  {
    icon: Users,
    title: "Team Spirit",
    description:
      "Be part of a team that believes in unity and sportsmanship.",
  },
  {
    icon: Target,
    title: "Improve Your Skills",
    description:
      "Get opportunities to learn, practice and improve your game.",
  },
  {
    icon: Award,
    title: "Make Your Mark",
    description:
      "Show your performance and earn your place in the team.",
  },
];

const initialForm = {
  name: "",
  age: "",
  phone: "",
  location: "",
  role: "",
  experience: "",
  description: "",
};

export default function JoinOurTeam() {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const cleanPhone = form.phone.replace(/\D/g, "");

    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10 digit mobile number.");
      return;
    }

    const message = `
🏏 *NEW PLAYER APPLICATION*
🔥 *FEARLESS FIGHTERS XI*

━━━━━━━━━━━━━━━━━━

👤 *PLAYER DETAILS*

Name: ${form.name}
Age: ${form.age}
Mobile: ${cleanPhone}
Location: ${form.location}

━━━━━━━━━━━━━━━━━━

🏏 *CRICKET INFORMATION*

Playing Role: ${form.role}
Experience: ${form.experience || "Not specified"}

━━━━━━━━━━━━━━━━━━

📝 *ABOUT THE PLAYER*

${form.description.trim() || "Not provided"}

━━━━━━━━━━━━━━━━━━

📩 New player has applied to join Fearless Fighters XI.

Please review this application and contact the player.
    `.trim();

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    // Open WhatsApp with the pre-filled application.
    const whatsappWindow = window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    if (!whatsappWindow) {
      // Fallback if the browser blocks the popup.
      window.location.href = whatsappURL;
    }

    setSubmitted(true);
  };

  const resetForm = () => {
    setForm(initialForm);
    setSubmitted(false);
    setError("");
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#080808] text-white">
      {/* HERO */}
      <section className="relative flex min-h-[560px] items-center border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(220,38,38,0.20),_transparent_55%)]" />
        <div className="absolute -right-20 top-10 h-80 w-80 rounded-full bg-red-600/10 blur-[100px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
              <Shield size={16} />
              FEARLESS FIGHTERS XI
            </div>

            <p className="mb-4 text-sm font-bold tracking-[0.25em] text-red-500">
              YOUR GAME. YOUR PASSION. YOUR TEAM.
            </p>

            <h1 className="text-5xl font-black leading-[1.05] sm:text-6xl lg:text-7xl">
              JOIN OUR
              <span className="block text-red-500">TEAM.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-400 sm:text-lg">
              Have the passion for cricket? Bring your talent, energy and
              fighting spirit. Become a part of Fearless Fighters XI and
              take your game to the next level.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#application"
                className="inline-flex items-center gap-3 rounded-lg bg-red-600 px-7 py-4 font-bold transition hover:bg-red-700"
              >
                Apply Now <ArrowRight size={19} />
              </a>

              <Link
                to="/players"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-7 py-4 font-semibold transition hover:border-red-500 hover:text-red-400"
              >
                Meet Our Players
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-red-600/20 blur-[90px]" />

            <div className="relative rounded-3xl border border-red-500/30 bg-gradient-to-br from-[#241010] via-[#151515] to-black p-8 text-center shadow-2xl shadow-red-950/30 sm:p-12">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-red-500 bg-red-600/10">
                <Trophy size={55} className="text-red-500" />
              </div>

              <h2 className="mt-7 text-3xl font-black sm:text-4xl">
                FEARLESS
                <span className="block text-red-500">FIGHTERS XI</span>
              </h2>

              <p className="mt-4 text-sm tracking-[0.3em] text-gray-400">
                ONE TEAM. ONE DREAM.
              </p>

              <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/10 pt-7">
                <div>
                  <Trophy className="mx-auto text-red-500" size={23} />
                  <p className="mt-2 text-xs text-gray-400">COMPETE</p>
                </div>

                <div>
                  <Zap className="mx-auto text-red-500" size={23} />
                  <p className="mt-2 text-xs text-gray-400">PERFORM</p>
                </div>

                <div>
                  <Shield className="mx-auto text-red-500" size={23} />
                  <p className="mt-2 text-xs text-gray-400">FIGHT</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-bold tracking-[0.25em] text-red-500">
            WHY JOIN US?
          </p>

          <h2 className="mt-3 text-3xl font-black sm:text-4xl">
            MORE THAN JUST A TEAM
          </h2>

          <p className="mt-4 text-gray-400">
            Cricket is not just a game. It is passion, discipline and teamwork.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group rounded-2xl border border-white/10 bg-[#111] p-6 transition hover:border-red-500/50 hover:bg-[#171010]"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-600/10 text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-lg font-bold">{item.title}</h3>

                <p className="mt-3 text-sm leading-6 text-gray-400">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* PLAYER ROLES */}
      <section className="border-y border-white/10 bg-[#0d0d0d] py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-10 text-center">
            <p className="text-sm font-bold tracking-[0.25em] text-red-500">
              FIND YOUR PLACE
            </p>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              WE WELCOME EVERY TALENT
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {roles.map((role, index) => (
              <div
                key={role}
                className="rounded-xl border border-white/10 bg-black p-6 text-center transition hover:border-red-500/60"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-600/10 text-red-500">
                  {index === 0 && <Target size={23} />}
                  {index === 1 && <Zap size={23} />}
                  {index === 2 && <Trophy size={23} />}
                  {index === 3 && <Shield size={23} />}
                </div>

                <h3 className="mt-4 font-bold">{role}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* APPLICATION FORM */}
      <section id="application" className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-24">
            <p className="text-sm font-bold tracking-[0.25em] text-red-500">
              TAKE THE FIRST STEP
            </p>

            <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">
              READY TO
              <span className="block text-red-500">JOIN US?</span>
            </h2>

            <p className="mt-6 leading-7 text-gray-400">
              Fill in your details and tell us about your cricket experience.
              Your application will open directly in our team's WhatsApp.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-600/10 text-red-500">
                  <Users size={21} />
                </div>

                <div>
                  <p className="font-semibold">Be Part of the Squad</p>
                  <p className="text-sm text-gray-500">
                    Join the Fearless family
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-600/10 text-red-500">
                  <Award size={21} />
                </div>

                <div>
                  <p className="font-semibold">Show Your Talent</p>
                  <p className="text-sm text-gray-500">
                    Let your performance speak
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-600/10 text-green-500">
                  <MessageCircle size={21} />
                </div>

                <div>
                  <p className="font-semibold">WhatsApp Application</p>
                  <p className="text-sm text-gray-500">
                    Directly contact our team
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111] p-6 sm:p-9">
            {submitted ? (
              <div className="py-14 text-center">
                <CheckCircle2
                  size={58}
                  className="mx-auto text-green-500"
                />

                <h3 className="mt-5 text-2xl font-black">
                  WhatsApp Opened!
                </h3>

                <p className="mt-3 leading-7 text-gray-400">
                  Your application details have been prepared in WhatsApp.
                  Please press the Send button there to submit your
                  application to Fearless Fighters XI.
                </p>

                <div className="mx-auto mt-6 max-w-sm rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                  <p className="text-sm text-green-400">
                    WhatsApp Number
                  </p>
                  <p className="mt-1 font-bold text-white">
                    +91 70890 30657
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-7 rounded-lg bg-red-600 px-6 py-3 font-bold transition hover:bg-red-700"
                >
                  Submit Another Application
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-2xl font-black">
                  PLAYER APPLICATION
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Enter your correct details below.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm text-gray-300">
                        Full Name *
                      </label>

                      <div className="relative">
                        <UserRound
                          className="absolute left-3 top-3.5 text-gray-500"
                          size={18}
                        />

                        <input
                          required
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Enter your name"
                          className="w-full rounded-lg border border-white/10 bg-black py-3 pl-10 pr-3 outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-gray-300">
                        Age *
                      </label>

                      <div className="relative">
                        <CalendarDays
                          className="absolute left-3 top-3.5 text-gray-500"
                          size={18}
                        />

                        <input
                          required
                          type="number"
                          min="10"
                          max="60"
                          name="age"
                          value={form.age}
                          onChange={handleChange}
                          placeholder="Your age"
                          className="w-full rounded-lg border border-white/10 bg-black py-3 pl-10 pr-3 outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-gray-300">
                        Mobile Number *
                      </label>

                      <div className="relative">
                        <Phone
                          className="absolute left-3 top-3.5 text-gray-500"
                          size={18}
                        />

                        <input
                          required
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]{10}"
                          maxLength={10}
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="10 digit mobile number"
                          className="w-full rounded-lg border border-white/10 bg-black py-3 pl-10 pr-3 outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-gray-300">
                        Location *
                      </label>

                      <div className="relative">
                        <MapPin
                          className="absolute left-3 top-3.5 text-gray-500"
                          size={18}
                        />

                        <input
                          required
                          name="location"
                          value={form.location}
                          onChange={handleChange}
                          placeholder="Village / City"
                          className="w-full rounded-lg border border-white/10 bg-black py-3 pl-10 pr-3 outline-none focus:border-red-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Preferred Playing Role *
                    </label>

                    <select
                      required
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-gray-300 outline-none focus:border-red-500"
                    >
                      <option value="">Select your role</option>

                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Cricket Experience
                    </label>

                    <select
                      name="experience"
                      value={form.experience}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-gray-300 outline-none focus:border-red-500"
                    >
                      <option value="">Select experience</option>
                      <option value="Beginner">Beginner</option>
                      <option value="1-2 Years">1-2 Years</option>
                      <option value="3-5 Years">3-5 Years</option>
                      <option value="5+ Years">5+ Years</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Tell Us About Yourself
                    </label>

                    <textarea
                      rows="4"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Your cricket experience, achievements, batting/bowling style..."
                      className="w-full resize-none rounded-lg border border-white/10 bg-black px-4 py-3 outline-none focus:border-red-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-3 rounded-lg bg-green-600 py-4 font-black tracking-wide transition hover:bg-green-700"
                  >
                    <MessageCircle size={20} />
                    SUBMIT VIA WHATSAPP
                    <ArrowRight size={19} />
                  </button>

                  <p className="text-center text-xs leading-6 text-gray-500">
                    Your details will open in WhatsApp. You must press Send
                    to submit your application.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="border-t border-white/10 bg-gradient-to-r from-[#1b0808] via-[#110909] to-black py-16">
        <div className="mx-auto max-w-5xl px-5 text-center">
          <Trophy size={38} className="mx-auto text-red-500" />

          <h2 className="mt-5 text-3xl font-black sm:text-4xl">
            PLAY WITH PRIDE. FIGHT WITH HEART.
          </h2>

          <p className="mt-4 text-gray-400">
            Fearless Fighters XI — where passion meets performance.
          </p>

          <Link
            to="/matches"
            className="mt-8 inline-flex items-center gap-2 font-bold text-red-400 hover:text-red-300"
          >
            Explore Our Matches <ChevronRight size={19} />
          </Link>
        </div>
      </section>
    </div>
  );
}
