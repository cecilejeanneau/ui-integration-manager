import { dashboardHighlights, quickActions } from "./features/home/homeContent.ts";
import { useLocalTime } from "./hooks/useLocalTime.ts";
import { Badge } from "./components/Badge.tsx";
import { MetricCard } from "./components/MetricCard.tsx";
import { Panel } from "./components/Panel.tsx";
import { SectionHeading } from "./components/SectionHeading.tsx";

function App() {
  const localTime = useLocalTime();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09111f] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.28),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,_rgba(15,23,42,0.2),_rgba(2,6,23,0.8))]" />
      <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-8 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 sm:px-8 lg:px-10">
        <header className="mb-10 flex flex-col gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <Badge label="Starter shell" />
            <div className="space-y-3">
              <h1 className="font-roboto text-4xl leading-tight text-white sm:text-5xl">
                A neutral, reusable React base for the workspace.
              </h1>
              <p className="max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                This scaffold gives you a clean landing page, a small component
                library, and a place to grow product-specific screens later.
              </p>
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-300 sm:min-w-72">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Local time</span>
              <span className="font-medium text-white">{localTime}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Theme</span>
              <span className="font-medium text-sky-300">Deep slate</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Status</span>
              <span className="font-medium text-emerald-300">Ready to extend</span>
            </div>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <Panel className="space-y-6">
            <SectionHeading
              eyebrow="Highlights"
              title="A few primitives to build from"
              description="These cards are intentionally generic so they can be reused for dashboards, tools, or product landing pages."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              {dashboardHighlights.map((item) => (
                <MetricCard key={item.label} {...item} />
              ))}
            </div>
          </Panel>

          <Panel className="space-y-6">
            <SectionHeading
              eyebrow="Quick actions"
              title="Starter interactions"
              description="Wire these into navigation, modals, or API calls when the app starts to take shape."
            />

            <div className="space-y-3">
              {quickActions.map((action) => (
                <button
                  key={action.title}
                  type="button"
                  className="group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left transition hover:border-sky-400/40 hover:bg-sky-400/10"
                >
                  <span>
                    <span className="block font-medium text-white">
                      {action.title}
                    </span>
                    <span className="mt-1 block text-sm text-slate-400">
                      {action.description}
                    </span>
                  </span>
                  <span className="material-symbols-rounded text-xl text-sky-300 transition group-hover:translate-x-0.5">
                    arrow_forward
                  </span>
                </button>
              ))}
            </div>
          </Panel>
        </section>

        <footer className="mt-6 flex flex-col gap-3 rounded-[1.5rem] border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-400 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <p>Built as a neutral starting point for future screens and features.</p>
          <p className="text-slate-500">src/components, src/hooks, src/features</p>
        </footer>
      </div>
    </main>
  );
}

export default App;
