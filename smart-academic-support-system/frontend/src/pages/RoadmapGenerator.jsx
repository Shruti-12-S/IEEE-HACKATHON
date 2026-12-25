import { useEffect, useState } from "react";
import { Bot, Sparkles, BookOpen, Trophy, CheckCircle2, ExternalLink, Youtube } from "lucide-react";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";

const RoadmapGenerator = () => {
  const [skill, setSkill] = useState("MERN Stack");
  const [roadmaps, setRoadmaps] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const load = () => {
    api("/roadmaps/my")
      .then(setRoadmaps)
      .catch((err) => setError(err.message || "Failed to load roadmaps."));
  };
  
  useEffect(() => {
    load();
    api("/ai/status").then(setAiStatus).catch(() => setAiStatus({ provider: "fallback" }));
  }, []);

  const generate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/roadmaps/generate", { method: "POST", body: { skill } });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (error && !roadmaps) return <ErrorBox message={error} />;
  if (!roadmaps) return <Loading label="Loading roadmaps" />;

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-[#2A2A28]">AI Skill Roadmap Generator</h2>
            <p className="text-xs sm:text-sm text-[#5A5A55]">Provider: {aiStatus?.provider || "checking"} {aiStatus?.provider === "fallback" ? "(built-in fallback active)" : "(live AI active)"}</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#F5E01A]/40 px-3 py-1 text-xs font-bold text-[#2A2A28]"><Bot className="mr-1 inline h-3.5 w-3.5 sm:h-4 sm:w-4" /> AI enabled</span>
        </div>
        {error && <div className="mt-4"><ErrorBox message={error} /></div>}
        <form className="mt-4 flex flex-col gap-2.5 sm:gap-3 sm:flex-row" onSubmit={generate}>
          <input className="input min-w-0 flex-1" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="Python, Data Science, Cloud Computing..." />
          <button className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2A2A28] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2A2A28]/90 disabled:opacity-50" disabled={loading}><Sparkles className="h-4 w-4" /> {loading ? "Generating..." : "Generate"}</button>
        </form>
        <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
          {["Python", "MERN Stack", "Machine Learning", "Cloud Computing", "Communication Skills"].map((item) => <button className="btn-secondary px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm" key={item} onClick={() => setSkill(item)}>{item}</button>)}
        </div>
      </div>

      <div className="space-y-4">
        {roadmaps.length ? roadmaps.map((roadmap) => (
          <section className="card" key={roadmap._id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#2A2A28]">{roadmap.skill}</h3>
                <p className="text-sm text-[#5A5A55]">{roadmap.summary}</p>
                <p className="mt-1 text-xs text-[#5A5A55]">Provider: {roadmap.aiProvider || "fallback"}</p>
              </div>
              <span className="font-bold text-[#2F6B1E]">{roadmap.progress}% complete</span>
            </div>
            
            <div className="mt-4 sm:mt-5 grid gap-4 sm:gap-6 lg:grid-cols-3">
              {roadmap.stages.map((stage) => (
                <div className="flex flex-col justify-between rounded-xl border border-[#2A2A28]/10 bg-[#F5F1E6]/70 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-200 min-w-0" key={stage.name}>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2A28]/10 pb-3">
                      <h4 className="text-base sm:text-lg font-bold text-[#2A2A28]">{stage.name} Stage</h4>
                      <span className="shrink-0 rounded-full bg-[#6EC1FF]/25 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-[#0369A1]">
                        {stage.name === "Beginner" ? "Weeks 1-4" : stage.name === "Intermediate" ? "Weeks 5-8" : "Weeks 9-12"}
                      </span>
                    </div>

                    {/* Goals */}
                    <div className="mt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5A5A55]">Core Goals</p>
                      <ul className="mt-2 space-y-2">
                        {stage.goals.map((g, i) => (
                          <li className="flex items-start gap-2 text-xs sm:text-sm text-[#5A5A55]" key={i}>
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4D8B2A]" />
                            <span className="min-w-0 break-words">{g}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Resources */}
                    <div className="mt-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5A5A55]">Recommended Resources</p>
                      <div className="mt-2 space-y-2">
                        {stage.resources.map((r, i) => {
                          const isYoutube = r.type?.toLowerCase().includes("youtube") || r.url?.includes("youtube.com") || r.url?.includes("youtu.be");
                          const isDoc = r.type?.toLowerCase().includes("doc") || r.url?.includes("docs.") || r.url?.includes("developer.mozilla.org");
                          return (
                            <a 
                              className="flex items-center justify-between gap-2 rounded-lg border border-[#2A2A28]/10 bg-white p-2.5 text-xs sm:text-sm transition hover:border-[#6EC1FF]/35 hover:bg-[#6EC1FF]/20 min-w-0" 
                              href={r.url} 
                              key={`${stage.name}-res-${i}`} 
                              target="_blank" 
                              rel="noreferrer"
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                {isYoutube ? (
                                  <Youtube className="h-4 w-4 shrink-0 text-red-600" />
                                ) : isDoc ? (
                                  <BookOpen className="h-4 w-4 shrink-0 text-[#0369A1]" />
                                ) : (
                                  <Sparkles className="h-4 w-4 shrink-0 text-[#C7AC00]" />
                                )}
                                <span className="font-medium text-[#2A2A28] truncate">{r.title}</span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0 text-[10px] sm:text-[11px] font-semibold text-[#5A5A55]">
                                <span className="hidden xs:inline">{r.type || "Link"}</span>
                                <ExternalLink className="h-3 w-3" />
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Project Ideas */}
                  <div className="mt-6 border-t border-[#2A2A28]/10 pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5A5A55] flex items-center gap-1.5 mb-2">
                      <Trophy className="h-3.5 w-3.5 text-[#C7AC00]" /> Resume-Boosting Projects
                    </p>
                    <div className="space-y-2.5">
                      {stage.projectIdeas.map((p, i) => (
                        <div className="rounded-lg bg-white border border-[#2A2A28]/10 p-3 text-xs text-[#5A5A55] shadow-sm" key={i}>
                          <p className="font-semibold text-[#2A2A28] mb-1">Project #{i + 1}</p>
                          <p className="leading-relaxed">{p}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )) : <Empty title="No roadmaps yet" text="Generate one to start tracking a skill." />}
      </div>
    </div>
  );
};

export default RoadmapGenerator;
