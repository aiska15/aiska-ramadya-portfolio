import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from './data/profile.js';
import { PROJECT_CATEGORIES, PROJECTS_REGISTRY } from './data/projectsRegistry.js';
import StudioHero from './components/StudioHero.jsx';
import DashboardThumbnailSvg from './components/DashboardThumbnailSvg.jsx';
import SuperstoreCaseStudy from './components/SuperstoreCaseStudy.jsx';

export default function App() {
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  const visibleProjects = PROJECTS_REGISTRY.filter(
    (p) => activeCategory === 'All' || p.category === activeCategory
  );

  const openProject = (id) => {
    setActiveProjectId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = () => {
    setActiveProjectId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeProjectId === 'superstore-profitability-audit') {
    return (
      <div className="min-h-screen bg-[#111317] text-[#F1F5F2] studio-grain">
        <SuperstoreCaseStudy onBack={goHome} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#111317] text-[#F1F5F2]">
      <StudioHero onOpenSuperstore={() => openProject('superstore-profitability-audit')} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-24">
        {/* Selected Work — Index-Numbered Magazine Spreads */}
        <section id="projects" className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0DD9B8]">
                Selected Index • 2026
              </p>
              <h2 className="font-serif italic text-4xl sm:text-5xl text-white mt-1">
                Verified Case Studies
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              {PROJECT_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-2 border transition-colors uppercase tracking-wider ${
                      active
                        ? 'border-[#0DD9B8] bg-[#0DD9B8]/15 text-[#0DD9B8]'
                        : 'border-white/10 bg-[#171B21] text-slate-400 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleProjects.length === 0 ? (
            <div className="border border-dashed border-white/15 bg-[#161A20] p-12 text-center space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#84CC16]">Upcoming Track</p>
              <h3 className="font-display text-xl font-bold text-white">
                Machine Learning Case Study Currently in Final Validation
              </h3>
              <p className="text-sm text-slate-400 max-w-lg mx-auto">
                Only 100%-completed, verified projects are published live here. Switch back to inspect the live
                Superstore BI &amp; Tableau audit.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#111317] bg-[#0DD9B8] hover:bg-[#34D399] px-5 py-2.5 font-semibold transition-colors"
              >
                View Live BI Case Study
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {visibleProjects.map((project, idx) => {
                const num = String(idx + 1).padStart(2, '0');
                return (
                  <article
                    key={project.id}
                    className="relative group border border-white/10 bg-[#161A20] hover:border-white/25 transition-colors p-6 sm:p-8 lg:p-10"
                  >
                    <span className="pointer-events-none absolute top-2 left-2.5 font-mono text-[10px] text-white/25">+</span>
                    <span className="pointer-events-none absolute top-2 right-2.5 font-mono text-[10px] text-white/25">+</span>
                    <span className="pointer-events-none absolute bottom-2 left-2.5 font-mono text-[10px] text-white/25">+</span>
                    <span className="pointer-events-none absolute bottom-2 right-2.5 font-mono text-[10px] text-white/25">+</span>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                      <div className="lg:col-span-6 space-y-5">
                        <div className="flex items-baseline justify-between border-b border-white/10 pb-3">
                          <span className="font-serif italic text-5xl text-white/25 group-hover:text-[#0DD9B8] transition-colors">
                            {num}
                          </span>
                          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider">
                            <span className="text-[#0DD9B8]">{project.category}</span>
                            <span className="text-white/20">/</span>
                            <span className="text-slate-400">{project.status}</span>
                          </div>
                        </div>

                        <h3 className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight">
                          {project.title}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed">{project.summary}</p>

                        <div className="grid grid-cols-3 gap-4 border-y border-white/10 py-4">
                          {project.metrics.map((m) => (
                            <div key={m.label}>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{m.label}</p>
                              <p
                                className={`font-mono text-base sm:text-lg font-semibold mt-1 tabular-nums ${
                                  m.tone === 'red'
                                    ? 'text-[#F87171]'
                                    : m.tone === 'emerald'
                                    ? 'text-[#34D399]'
                                    : 'text-[#60A5FA]'
                                }`}
                              >
                                {m.value}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                          <div className="flex flex-wrap gap-2">
                            {project.stack.map((tech) => (
                              <span
                                key={tech}
                                className="font-mono text-[11px] text-slate-300 border border-white/10 px-2.5 py-1 bg-[#111317]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => openProject(project.id)}
                            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#111317] bg-[#F1F5F2] hover:bg-[#0DD9B8] px-5 py-3 font-semibold transition-colors"
                          >
                            Inspect Case Study
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="lg:col-span-6">
                        <button
                          type="button"
                          onClick={() => openProject(project.id)}
                          className="block w-full text-left focus:outline-none"
                          aria-label={`Inspect ${project.title}`}
                        >
                          <div className="transition-transform duration-300 group-hover:scale-[1.01]">
                            <DashboardThumbnailSvg />
                          </div>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Capabilities Spec Ledger */}
        <section id="capabilities" className="space-y-8">
          <div className="border-b border-white/10 pb-5">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#84CC16]">Technical Specification</p>
            <h2 className="font-serif italic text-4xl text-white mt-1">Capabilities &amp; Craft</h2>
          </div>

          <div className="divide-y divide-white/10 border-b border-white/10">
            {PROFILE.capabilities.map((cap) => (
              <div
                key={cap.group}
                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <div className="md:col-span-1 font-serif italic text-2xl text-[#0DD9B8]">{cap.numeral}</div>
                <div className="md:col-span-4">
                  <h3 className="font-display font-bold text-xl text-white">{cap.group}</h3>
                </div>
                <div className="md:col-span-4 text-sm text-slate-400 leading-relaxed">{cap.summary}</div>
                <div className="md:col-span-3 flex flex-wrap md:justify-end gap-1.5">
                  {cap.skills.map((s) => (
                    <span
                      key={s}
                      className="font-mono text-[11px] text-slate-300 border border-white/10 bg-[#161A20] px-2.5 py-1"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#0E1014]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div>
            <span className="text-white font-semibold">{PROFILE.name}</span> — {PROFILE.institution}
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={PROFILE.links.tableauPublic}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0DD9B8] transition-colors"
            >
              Tableau Public ↗
            </a>
            {PROFILE.links.github && (
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#0DD9B8] transition-colors"
              >
                GitHub ↗
              </a>
            )}
            <span className="text-slate-500">{PROFILE.coordinates}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
