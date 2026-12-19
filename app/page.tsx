
import Image from "next/image";

const issues = [
  { icon: "🚗", title: "Damaged Roads", color: "bg-red-500/15" },
  { icon: "💧", title: "Blocked Drainage", color: "bg-blue-500/15" },
  { icon: "🗑️", title: "Waste and Refuse", color: "bg-yellow-500/15" },
  { icon: "💡", title: "Broken Streetlights", color: "bg-orange-500/15" },
  { icon: "🚰", title: "Burst Water Pipes", color: "bg-cyan-500/15" },
];

const steps = [
  {
    number: "01",
    title: "Report the Issue",
    description: "Describe the public issue you have noticed in your community.",
    icon: "📝",
  },
  {
    number: "02",
    title: "Confirm Location",
    description: "Provide your LGA, community and relevant location details.",
    icon: "📍",
  },
  {
    number: "03",
    title: "Prepare Your Complaint",
    description: "Lumi helps organise your information into a structured complaint.",
    icon: "🤖",
  },
  {
    number: "04",
    title: "Review and Track",
    description: "Approve your complaint and use its reference number to track it.",
    icon: "✓",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-b from-navy-900 via-slate-900 to-navy-900 text-white">

      {/* Hero Section */}
      <section className="relative px-4 py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900/40 to-transparent pointer-events-none" />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          <div className="max-w-2xl">
            <p className="text-green-400 font-semibold tracking-widest uppercase text-sm mb-5">
              Civic reporting for Kwara State
            </p>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-7">
              See a problem?
              <span className="block text-green-400">
                Your voice matters.
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-200 leading-relaxed mb-9 max-w-xl">
              Accessly helps you document public issues in your community,
              prepare structured complaints and keep track of your submissions.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/report"
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-lg transition duration-300 text-center shadow-lg shadow-green-950/30"
              >
                Report an Issue →
              </a>

              <a
                href="/track"
                className="bg-transparent hover:bg-white/10 text-white font-bold py-4 px-8 rounded-lg border-2 border-white/80 transition duration-300 text-center"
              >
                Track a Complaint
              </a>
            </div>

            <p className="mt-8 text-sm text-slate-300">
              Built for communities. Designed to strengthen public institutions.
            </p>
          </div>

          <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[480px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-black/30">
            <Image
              src="/accessly-hero.png"
              alt="A resident documenting a damaged community road with a smartphone"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/45 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-white font-semibold text-lg drop-shadow-lg">
                Every community deserves to be heard.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Common Issues */}
      <section className="py-16 px-4 border-y border-white/10 bg-white/[0.025]">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-12">
            <p className="text-green-400 uppercase tracking-widest text-sm font-semibold mb-3">
              What can you report?
            </p>
            <h2 className="text-3xl md:text-4xl font-bold">
              Common Issues <span className="text-green-400">Reported</span>
            </h2>
            <p className="text-slate-300 mt-4 max-w-2xl mx-auto">
              Help bring attention to public infrastructure and environmental
              problems affecting your community.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {issues.map((issue) => (
              <div
                key={issue.title}
                className="bg-white/[0.06] border border-white/10 rounded-xl p-7 text-center hover:bg-white/[0.10] hover:border-green-500/40 hover:-translate-y-1 transition duration-300"
              >
                <div className={`${issue.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5`}>
                  <span className="text-3xl" role="img" aria-label={issue.title}>
                    {issue.icon}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-white">
                  {issue.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-14">
            <p className="text-green-400 uppercase tracking-widest text-sm font-semibold mb-3">
              Simple. Structured. Accessible.
            </p>
            <h2 className="text-3xl md:text-4xl font-bold">
              How It <span className="text-green-400">Works</span>
            </h2>
            <p className="text-slate-300 mt-4 max-w-2xl mx-auto">
              From identifying a problem to preparing a complaint, Accessly
              makes the reporting process easier to navigate.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative bg-white/[0.06] border border-white/10 rounded-xl p-7 hover:border-green-500/40 transition duration-300"
              >
                <div className="flex items-center justify-between mb-7">
                  <span className="text-green-400 text-2xl font-bold">
                    {step.number}
                  </span>
                  <span className="text-3xl" role="img" aria-label={step.title}>
                    {step.icon}
                  </span>
                </div>

                <h3 className="text-xl font-semibold mb-3">
                  {step.title}
                </h3>

                <p className="text-slate-300 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resident Control */}
      <section className="px-4 pb-20">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-navy-800 to-slate-800 border border-white/10 rounded-2xl p-8 md:p-12 text-center shadow-xl">

          <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">🛡️</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-bold mb-5">
            Your Voice, Your Control
          </h2>

          <p className="text-slate-200 text-lg leading-relaxed max-w-3xl mx-auto mb-7">
            You remain in control of your complaints. Accessly helps you
            organise and present your concerns, while you review and approve
            the complaint before it is saved and prepared for submission.
          </p>

          <span className="inline-flex bg-green-500/15 text-green-300 border border-green-500/20 px-5 py-2 rounded-full text-sm font-medium">
            Secure · Transparent · Resident-Controlled
          </span>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-navy-800 to-navy-900 border-t border-white/10">
        <div className="max-w-4xl mx-auto text-center">

          <h2 className="text-3xl md:text-4xl font-bold mb-5">
            Your community deserves attention.
          </h2>

          <p className="text-lg md:text-xl text-slate-200 mb-9">
            Start by reporting what you see.
          </p>

          <a
            href="/report"
            className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-10 rounded-lg transition duration-300 shadow-lg shadow-green-950/30"
          >
            Report an Issue Now →
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-900 border-t border-white/10 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto text-center">

          <h3 className="text-2xl font-bold mb-3">
            Accessly
          </h3>

          <p className="text-slate-300 max-w-2xl mx-auto leading-relaxed">
            A civic technology initiative designed to strengthen communication
            between residents and public institutions and contribute to
            improved public service delivery across Kwara State.
          </p>

          <p className="text-slate-500 text-sm mt-7">
            Your community. Your voice. Your Accessly.
          </p>
        </div>
      </footer>

    </main>
  );
}
