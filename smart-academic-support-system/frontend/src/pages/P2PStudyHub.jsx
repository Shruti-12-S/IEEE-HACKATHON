import { useEffect, useState, useRef } from "react";
import { Users, Send, Plus, ArrowRight, MessageSquare, ThumbsUp, ThumbsDown, Link2, ExternalLink, RefreshCw, BookOpen, Star, Sparkles, Award, GraduationCap, Flame, ArrowUpRight, Upload, FileText, Download, X } from "lucide-react";
import { api, downloadApiFile } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";
import { useAuth } from "../context/AuthContext";

const getInitials = (name) => {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
};

const getAvatarColor = (name) => {
  if (!name) return "bg-[#F5F1E6]/70 text-[#5A5A55]";
  const colors = [
    "bg-[#6EC1FF]/20 text-[#0369A1] border border-[#6EC1FF]/35",
    "bg-[#E8C4FF]/30 text-[#6B21A8] border border-[#E8C4FF]/50",
    "bg-[#8BD35F]/20 text-[#2F6B1E] border border-[#8BD35F]/40",
    "bg-pink-50 text-pink-700 border border-pink-200/40",
    "bg-[#F5E01A]/30 text-[#6B5B00] border border-[#F5E01A]/50",
    "bg-purple-50 text-purple-700 border border-purple-200/40",
    "bg-cyan-50 text-cyan-700 border border-cyan-200/40"
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const P2PStudyHub = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("circles"); // circles | resources
  const [roadmaps, setRoadmaps] = useState([]);
  const [peers, setPeers] = useState([]);
  const [circles, setCircles] = useState([]);
  const [selectedCircle, setSelectedCircle] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create circle form state
  const [newCircleName, setNewCircleName] = useState("");
  const [newCircleDesc, setNewCircleDesc] = useState("");
  const [newCircleSkill, setNewCircleSkill] = useState("");

  // Resource sharing state
  const [selectedSkill, setSelectedSkill] = useState("");
  const [resources, setResources] = useState([]);
  const [shareTitle, setShareTitle] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [shareNotes, setShareNotes] = useState("");
  const [shareFile, setShareFile] = useState(null);
  const [shareType, setShareType] = useState("video");
  const notesFileInputRef = useRef(null);

  const chatEndRef = useRef(null);

  // Load baseline data
  useEffect(() => {
    setLoading(true);
    Promise.all([
      api("/roadmaps/my"),
      api("/study-circles/peers"),
      api("/study-circles")
    ])
      .then(([roadmapData, peerData, circleData]) => {
        setRoadmaps(roadmapData);
        setPeers(peerData);
        setCircles(circleData);
        if (roadmapData.length > 0) {
          setNewCircleSkill(roadmapData[0].skill);
          setSelectedSkill(roadmapData[0].skill);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Poll chat messages for active study circle
  useEffect(() => {
    if (!selectedCircle) return;

    const fetchMessages = () => {
      api(`/study-circles/${selectedCircle._id}/messages`)
        .then(setChatMessages)
        .catch(console.error);
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3500);
    return () => clearInterval(interval);
  }, [selectedCircle]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Fetch resources when selected skill changes
  useEffect(() => {
    if (!selectedSkill) return;
    api(`/study-circles/resources/${encodeURIComponent(selectedSkill)}`)
      .then(setResources)
      .catch(console.error);
  }, [selectedSkill]);

  const handleCreateCircle = async (e) => {
    e.preventDefault();
    if (!newCircleName.trim() || !newCircleSkill) return;

    try {
      const circle = await api("/study-circles", {
        method: "POST",
        body: { name: newCircleName, description: newCircleDesc, skill: newCircleSkill }
      });
      setCircles([circle, ...circles]);
      setSelectedCircle(circle);
      setNewCircleName("");
      setNewCircleDesc("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleJoinCircle = async (circleId) => {
    try {
      const circle = await api(`/study-circles/${circleId}/join`, { method: "POST" });
      setCircles(circles.map(c => c._id === circleId ? circle : c));
      setSelectedCircle(circle);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedCircle) return;

    try {
      const text = chatInput;
      setChatInput("");
      const updatedMessages = await api(`/study-circles/${selectedCircle._id}/messages`, {
        method: "POST",
        body: { text }
      });
      setChatMessages(updatedMessages);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Please choose a file smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setError("");
      setShareFile({
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        data: reader.result
      });
    };
    reader.onerror = () => setError("Could not read selected file.");
    reader.readAsDataURL(file);
  };

  const handleShareResource = async (e) => {
    e.preventDefault();
    if (!shareTitle.trim() || !selectedSkill) return;
    if (shareType === "notes" && !shareFile && !shareUrl.trim()) {
      setError("Please upload a notes file or provide a reference link.");
      return;
    }
    if (shareType !== "notes" && !shareUrl.trim()) {
      setError("Please enter a resource URL.");
      return;
    }

    try {
      setError("");
      const resource = await api("/study-circles/resources", {
        method: "POST",
        body: {
          title: shareTitle.trim(),
          url: shareUrl.trim(),
          notes: shareNotes.trim(),
          ...(shareFile ? { attachment: shareFile } : {}),
          type: shareType,
          skill: selectedSkill
        }
      });
      setResources([resource, ...resources]);
      setShareTitle("");
      setShareUrl("");
      setShareNotes("");
      setShareFile(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVote = async (resourceId, type) => {
    try {
      const data = await api(`/study-circles/resources/${resourceId}/vote`, {
        method: "POST",
        body: { vote: type }
      });
      setResources(resources.map(r => r._id === resourceId ? { ...r, score: data.score, userVote: data.userVote } : r));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <Loading label="Connecting to study hub..." />;

  return (
    <div className="space-y-6">
      {/* Premium Dashboard Welcome Header */}
      <div className="rounded-2xl bg-[#2A2A28] p-5 sm:p-6 text-[#F5F1E6] shadow-[0_10px_28px_rgba(42,42,40,0.12)] relative overflow-hidden" style={{ backgroundColor: "#2A2A28", backgroundImage: "radial-gradient(circle at 92% 18%, rgba(139, 211, 95, 0.24) 0%, transparent 42%), radial-gradient(circle at 75% 110%, rgba(245, 224, 26, 0.16) 0%, transparent 38%)" }}>
        <div className="absolute top-[-20%] right-[-10%] h-48 w-48 rounded-full bg-white/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-20%] left-[-5%] h-36 w-36 rounded-full bg-white/5 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex rounded-full bg-[#F5E01A] px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2A2A28]">
              Co-Learning Space
            </span>
            <h2 className="text-xl font-extrabold sm:text-3xl text-white">P2P Study Hub & Resource Wall</h2>
            <p className="max-w-xl text-xs sm:text-sm text-[#F5F1E6]/80 leading-relaxed">
              Connect with classmates pursuing matching milestones, collaborate on circles message boards, and share crowdsourced learning material.
            </p>
          </div>

          <div className="flex w-full md:w-auto shrink-0 rounded-xl bg-black/20 p-1 border border-white/10 backdrop-blur-md">
            <button
              onClick={() => setActiveTab("circles")}
              className={`flex-1 md:flex-initial rounded-lg px-3 sm:px-4 py-2 text-xs font-bold transition duration-200 whitespace-nowrap ${activeTab === "circles" ? "bg-[#F5E01A] text-[#2A2A28] shadow" : "text-[#F5F1E6]/80 hover:text-white"}`}
            >
              Study Circles
            </button>
            <button
              onClick={() => setActiveTab("resources")}
              className={`flex-1 md:flex-initial rounded-lg px-3 sm:px-4 py-2 text-xs font-bold transition duration-200 whitespace-nowrap ${activeTab === "resources" ? "bg-[#F5E01A] text-[#2A2A28] shadow" : "text-[#F5F1E6]/80 hover:text-white"}`}
            >
              Resources & Notes
            </button>
          </div>
        </div>
      </div>

      {error && <ErrorBox message={error} />}

      {activeTab === "circles" ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          {/* Left panel: suggested matching connections & active circles list */}
          <div className="space-y-6">
            {/* Suggested Connections Match Card */}
            <div className="card space-y-4 shadow-sm border border-[#2A2A28]/10 bg-white">
              <div className="flex items-center justify-between border-b border-[#2A2A28]/10 pb-2">
                <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-orange-500 animate-pulse" /> Suggested Peer Matches
                </h3>
                <span className="text-[10px] text-[#5A5A55] font-bold">Proximity matching</span>
              </div>

              {peers.length ? (
                <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                  {peers.map((peer, idx) => (
                    <div key={idx} className="group flex items-center gap-3 p-2.5 rounded-xl border border-[#2A2A28]/10 bg-[#F5F1E6]/70 hover:border-[#6EC1FF]/35 hover:bg-[#6EC1FF]/20 hover:shadow-sm transition duration-200">
                      <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${getAvatarColor(peer.student?.name)}`}>
                        {getInitials(peer.student?.name)}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-bold text-[#2A2A28] text-xs truncate leading-none">{peer.student?.name}</p>
                          <span className="inline-flex rounded-full bg-[#6EC1FF]/20 px-1.5 py-0.5 text-[9px] font-extrabold text-[#0369A1] border border-[#6EC1FF]/35 shrink-0">
                            {peer.similarity}% Match
                          </span>
                        </div>
                        <p className="text-[10px] text-[#5A5A55] font-bold truncate uppercase">{peer.skill}</p>

                        <div className="flex items-center gap-2">
                          <div className="h-1 flex-1 rounded-full bg-slate-200 overflow-hidden">
                            <div className="h-full rounded-full bg-blue-500" style={{ width: `${peer.progress}%` }} />
                          </div>
                          <span className="text-[9.5px] font-bold text-[#5A5A55] shrink-0">{peer.progress}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-xs text-[#5A5A55] font-bold italic">Generate your AI study roadmaps to enable matching metrics!</p>
                </div>
              )}
            </div>

            {/* Create Study Circle Panel */}
            <div className="card space-y-4 shadow-sm border border-[#2A2A28]/10 bg-white">
              <div className="flex items-center gap-2 border-b border-[#2A2A28]/10 pb-2">
                <div className="rounded-lg bg-[#6EC1FF]/20 p-1.5 text-[#0369A1]">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider">Start Study Circle</h3>
              </div>

              <form onSubmit={handleCreateCircle} className="space-y-3">
                <div>
                  <input
                    className="input text-xs"
                    placeholder="Circle Name (e.g. Node API Builders)"
                    value={newCircleName}
                    onChange={(e) => setNewCircleName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <textarea
                    className="input text-xs min-h-16 resize-none"
                    placeholder="Short description / co-learning goal..."
                    value={newCircleDesc}
                    onChange={(e) => setNewCircleDesc(e.target.value)}
                  />
                </div>
                <div>
                  <select
                    className="input text-xs font-bold text-[#2A2A28]"
                    value={newCircleSkill}
                    onChange={(e) => setNewCircleSkill(e.target.value)}
                    required
                  >
                    {roadmaps.map(r => (
                      <option key={r._id} value={r.skill}>{r.skill}</option>
                    ))}
                    {roadmaps.length === 0 && (
                      <option value="">No Active Roadmaps</option>
                    )}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={roadmaps.length === 0}
                  className="btn-primary w-full py-2 text-xs font-bold hover:shadow-lg hover:shadow-blue-500/10 transition duration-200"
                >
                  <Plus className="h-4 w-4" /> Launch Circle
                </button>
              </form>
            </div>

            {/* Active Circles Card */}
            <div className="card space-y-3 shadow-sm border border-[#2A2A28]/10 bg-white">
              <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider border-b border-[#2A2A28]/10 pb-2">Active Study Circles</h3>

              {circles.length ? (
                <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                  {circles.map((circle) => {
                    const isMember = circle.members.some(m => m._id === user._id);
                    const isSelected = selectedCircle?._id === circle._id;
                    return (
                      <div
                        key={circle._id}
                        onClick={() => setSelectedCircle(circle)}
                        className={`p-3 rounded-xl border transition cursor-pointer flex flex-col gap-2 duration-200 ${isSelected
                            ? "bg-[#6EC1FF]/20 border-blue-300 shadow-md shadow-blue-500/5 ring-1 ring-blue-300/35"
                            : "bg-white border-[#2A2A28]/10 hover:bg-[#F5F1E6]/70 hover:border-slate-350"
                          }`}
                      >
                        <div className="flex justify-between items-start gap-1.5">
                          <h4 className="font-extrabold text-[#2A2A28] text-xs leading-tight">{circle.name}</h4>
                          <span className="text-[8.5px] font-extrabold uppercase text-[#6B21A8] bg-[#E8C4FF]/30 border border-[#E8C4FF]/50 rounded px-1.5 py-0.5 shrink-0">
                            {circle.skill}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5A5A55] font-medium line-clamp-2">{circle.description || "No description provided."}</p>
                        <div className="flex justify-between items-center mt-1 border-t border-slate-50 pt-2">
                          <span className="text-[10px] font-extrabold text-slate-450">{circle.members.length} peers collaborating</span>
                          {!isMember && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleJoinCircle(circle._id); }}
                              className="text-[10px] font-extrabold bg-[#2A2A28] hover:bg-[#2A2A28]/90 text-white rounded-lg px-2.5 py-1 transition"
                            >
                              Join Group
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-6 text-center">
                  <p className="text-xs text-[#5A5A55] font-bold italic">No circles started. Launch a circle to invite peers!</p>
                </div>
              )}
            </div>
          </div>

          {/* Main Area: Circle Chat Panel */}
          <div className="card p-0 flex flex-col justify-between min-h-[520px] border-[#2A2A28]/10 shadow-soft bg-white relative">
            {selectedCircle ? (
              <>
                {/* Active Circle Header */}
                <div className="border-b border-[#2A2A28]/10 p-4 flex items-center justify-between bg-[#F5F1E6]/70 rounded-t-2xl">
                  <div>
                    <h3 className="font-extrabold text-[#2A2A28] text-sm flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                      {selectedCircle.name}
                    </h3>
                    <p className="text-xs text-[#5A5A55] mt-0.5 font-semibold">Goal: {selectedCircle.description || "Milestone progress sharing."}</p>
                  </div>

                  {/* Facepile / Member avatars */}
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2.5 overflow-hidden">
                      {selectedCircle.members.slice(0, 4).map((member, i) => (
                        <div
                          key={i}
                          className={`inline-block h-7 w-7 rounded-full text-[9px] font-bold flex items-center justify-center border-2 border-white select-none shrink-0 ${getAvatarColor(member.name)}`}
                          title={`${member.name} (${member.email})`}
                        >
                          {getInitials(member.name)}
                        </div>
                      ))}
                      {selectedCircle.members.length > 4 && (
                        <span className="flex items-center justify-center h-7 w-7 rounded-full bg-[#F5F1E6]/70 border-2 border-white text-[9px] font-bold text-[#5A5A55] shrink-0">
                          +{selectedCircle.members.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Message list window */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[380px] bg-[#F5F1E6]/70">
                  {chatMessages.length ? (
                    chatMessages.map((msg, idx) => {
                      const isMe = msg.sender?._id === user._id;
                      return (
                        <div key={idx} className={`flex gap-2.5 items-start ${isMe ? "justify-end" : "justify-start"}`}>
                          {!isMe && (
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 select-none ${getAvatarColor(msg.sender?.name)}`}>
                              {getInitials(msg.sender?.name)}
                            </div>
                          )}

                          <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm space-y-1 ${isMe
                              ? "bg-[#2A2A28] text-white rounded-br-none"
                              : "bg-white text-[#2A2A28] rounded-bl-none border border-[#2A2A28]/10"
                            }`}>
                            {!isMe && (
                              <p className="text-[9.5px] font-extrabold text-slate-450 leading-none">{msg.sender?.name}</p>
                            )}
                            <p className="text-xs leading-relaxed break-words font-medium">{msg.text}</p>
                            <span className={`block text-[8px] text-right font-semibold opacity-60 ${isMe ? "text-slate-200" : "text-[#5A5A55]"}`}>
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-[#5A5A55] space-y-2">
                      <MessageSquare className="h-8 w-8 text-blue-500/40 animate-bounce" />
                      <h4 className="text-xs font-extrabold text-[#2A2A28]">Collaborative Board is Empty</h4>
                      <p className="text-[11px] font-medium text-[#5A5A55]">Ask a question or post code tips to begin co-learning!</p>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Form Chat input */}
                <form onSubmit={handleSendMessage} className="p-3 border-t border-[#2A2A28]/10 bg-white rounded-b-2xl flex gap-2">
                  <input
                    className="input flex-1 py-2 text-xs font-medium border-[#2A2A28]/10 focus:border-blue-500"
                    placeholder="Post a tip, drop documentation link, or coordinate study sessions..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim()}
                    className="inline-flex items-center justify-center rounded-xl bg-[#8BD35F] text-[#2A2A28] hover:brightness-95 disabled:opacity-40 px-4 py-2 font-bold transition shadow-sm"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-40 text-[#5A5A55] space-y-4">
                <div className="rounded-2xl bg-[#F5F1E6] border border-[#2A2A28]/10 p-5 text-[#2A2A28]">
                  <Users className="h-10 w-10 animate-pulse" />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="font-extrabold text-[#2A2A28] text-sm">Unlock Study Circles Collaboration</h3>
                  <p className="text-xs text-[#5A5A55] max-w-xs mx-auto font-semibold leading-relaxed">
                    Select a Study Circle in the sidebar panel or launch a new circle to coordinate milestones.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Reddit-style Community Resources Tab */
        <div className="grid gap-6 lg:grid-cols-[1fr_2.2fr]">
          {/* Left panel: sharing form */}
          <div className="space-y-6">
            {/* Share Link Form */}
            <div className="card space-y-4 shadow-sm border border-[#2A2A28]/10 bg-white">
              <div className="flex items-center gap-2 border-b border-[#2A2A28]/10 pb-2">
                <div className="rounded-lg bg-[#E8C4FF]/30 p-1.5 text-indigo-650">
                  <Link2 className="h-4 w-4" />
                </div>
                <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider">Crowdsource a Link or Notes</h3>
              </div>

              <form onSubmit={handleShareResource} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Track / Skill</label>
                  <select
                    className="input text-xs font-bold text-[#2A2A28] mt-1.5"
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                    required
                  >
                    {roadmaps.map(r => (
                      <option key={r._id} value={r.skill}>{r.skill}</option>
                    ))}
                    {roadmaps.length === 0 && (
                      <option value="">No Active Roadmaps</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Type</label>
                  <select
                    className="input text-xs font-bold text-[#2A2A28] mt-1.5"
                    value={shareType}
                    onChange={(e) => setShareType(e.target.value)}
                  >
                    <option value="video">YouTube / Video Playlists</option>
                    <option value="documentation">Official Docs / Cheat Sheets</option>
                    <option value="article">Blog Posts / Walkthroughs</option>
                    <option value="notes">Study Notes / Summaries</option>
                    <option value="other">Other reference course</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Title</label>
                  <input
                    className="input text-xs mt-1.5"
                    placeholder={shareType === "notes" ? "e.g. Dynamic Programming Quick Notes" : "e.g. Free Interactive CSS Flexbox Game"}
                    value={shareTitle}
                    onChange={(e) => setShareTitle(e.target.value)}
                    required
                  />
                </div>

                {shareType === "notes" ? (
                  <div>
                    <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Upload Notes File</label>
                    <input
                      ref={notesFileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    {shareFile ? (
                      <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 px-3 py-2.5 text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-[#2F6B1E]" />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#2A2A28]">{shareFile.fileName}</p>
                            <p className="text-[10px] text-[#5A5A55]">{(shareFile.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShareFile(null)}
                          className="rounded-lg p-1 text-[#5A5A55] hover:bg-white hover:text-[#2A2A28]"
                          aria-label="Remove file"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => notesFileInputRef.current?.click()}
                        className="mt-1.5 flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#2A2A28]/20 bg-[#F5F1E6]/50 px-4 py-5 text-center transition hover:border-[#2A2A28]/45 hover:bg-[#F5E01A]/15"
                      >
                        <Upload className="h-5 w-5 text-[#2A2A28]" />
                        <span className="text-xs font-bold text-[#2A2A28]">Click to upload notes</span>
                        <span className="text-[10px] text-[#5A5A55]">PDF, DOC, PPT, TXT, MD, or image (max 5 MB)</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Short Note (Optional)</label>
                    <textarea
                      className="input text-xs mt-1.5 min-h-[64px]"
                      placeholder="Add a brief takeaway or tip about this resource..."
                      value={shareNotes}
                      onChange={(e) => setShareNotes(e.target.value)}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">
                    {shareType === "notes" ? "Reference URL (Optional)" : "URL Link"}
                  </label>
                  <input
                    className="input text-xs mt-1.5"
                    type="url"
                    placeholder="https://..."
                    value={shareUrl}
                    onChange={(e) => setShareUrl(e.target.value)}
                    required={shareType !== "notes"}
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedSkill}
                  className="btn-primary w-full py-2.5 text-xs font-bold transition duration-200"
                >
                  <Plus className="h-4 w-4" /> {shareType === "notes" ? "Share Notes" : "Submit Resource"}
                </button>
              </form>
            </div>
          </div>

          {/* Right panel: Resource links lists */}
          <div className="card space-y-4 shadow-soft border border-[#2A2A28]/10 bg-white">
            <div className="flex items-center justify-between border-b border-[#2A2A28]/10 pb-3">
              <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider flex items-center gap-1.5">
                <Star className="h-4 w-4 text-amber-500 fill-amber-500" /> Crowdsourced Resources List
              </h3>
              <select
                className="rounded-lg bg-[#6EC1FF]/20 px-2.5 py-1 text-xs font-bold text-[#0369A1] border border-[#6EC1FF]/35 focus:outline-none focus:ring-1 focus:ring-blue-300 cursor-pointer"
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
              >
                {roadmaps.map(r => (
                  <option key={r._id} value={r.skill}>{r.skill}</option>
                ))}
                {roadmaps.length === 0 && (
                  <option value="">No Active Roadmaps</option>
                )}
              </select>
            </div>

            {resources.length ? (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {resources.map((res) => {
                  const score = res.score ?? 0;
                  const vote = res.userVote;
                  return (
                    <div key={res._id} className="flex items-start gap-4 rounded-2xl border border-[#2A2A28]/10 p-4 bg-white hover:border-[#6EC1FF]/35 hover:shadow-md transition duration-200">
                      {/* Reddit-style vote panel */}
                      <div className="flex flex-col items-center gap-1 shrink-0 bg-[#F5F1E6]/70 border border-[#2A2A28]/10 rounded-xl p-1 w-11 shadow-sm select-none">
                        <button
                          onClick={() => handleVote(res._id, vote === "up" ? "clear" : "up")}
                          className={`rounded p-1 transition ${vote === "up"
                              ? "text-[#0369A1] bg-[#6EC1FF]/20 shadow-sm border border-[#6EC1FF]/35"
                              : "text-[#5A5A55] hover:bg-slate-200/50"
                            }`}
                          title="Upvote"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                        <span className={`text-[11px] font-extrabold ${score > 0 ? "text-[#0369A1]" : score < 0 ? "text-[#B42318]" : "text-[#5A5A55]"}`}>
                          {score}
                        </span>
                        <button
                          onClick={() => handleVote(res._id, vote === "down" ? "clear" : "down")}
                          className={`rounded p-1 transition ${vote === "down"
                              ? "text-[#B42318] bg-[#FF7A5C]/15 shadow-sm border border-[#FF7A5C]/30"
                              : "text-[#5A5A55] hover:bg-slate-200/50"
                            }`}
                          title="Downvote"
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Content Details */}
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase border ${res.type === "video" ? "bg-red-50 text-red-700 border-red-200/30" :
                              res.type === "documentation" ? "bg-purple-50 text-purple-700 border-purple-200/30" :
                                res.type === "article" ? "bg-[#8BD35F]/20 text-[#2F6B1E] border-[#8BD35F]/40" :
                                  res.type === "notes" ? "bg-[#F5E01A]/40 text-[#2A2A28] border-[#E5C800]/50" :
                                    "bg-[#F5F1E6]/70 text-[#5A5A55] border-[#2A2A28]/10"
                            }`}>
                            {res.type === "documentation" ? "Documentation" : res.type === "notes" ? "Study Notes" : res.type}
                          </span>
                          <span className="text-[10px] text-[#5A5A55] font-bold">
                            Shared by <span className="text-[#5A5A55]">{res.submittedBy?.name || "Peer"}</span>
                          </span>
                        </div>

                        <h4 className="font-extrabold text-[#2A2A28] text-sm leading-snug">{res.title}</h4>

                        {res.notes && (
                          <div className="rounded-xl border border-[#2A2A28]/10 bg-[#F5F1E6]/70 p-3 text-xs leading-relaxed text-[#2A2A28] whitespace-pre-wrap">
                            {res.notes}
                          </div>
                        )}

                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          {(res.hasAttachment || res.attachment?.fileName) && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadApiFile(
                                  `/study-circles/resources/${res._id}/download`,
                                  res.attachment?.fileName || "study-notes"
                                ).catch((err) => setError(err.message))
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2A28]/15 bg-[#F5E01A]/40 hover:bg-[#F5E01A]/70 text-[#2A2A28] px-3 py-1.5 text-xs font-bold transition duration-200"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span className="max-w-[180px] truncate">{res.attachment?.fileName || "Download Notes"}</span>
                              {res.attachment?.size ? (
                                <span className="text-[10px] opacity-70">({Math.max(1, Math.round(res.attachment.size / 1024))} KB)</span>
                              ) : null}
                            </button>
                          )}
                          {res.url && (
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#2A2A28]/15 bg-white hover:bg-[#F5E01A]/30 text-[#0369A1] px-2.5 py-1.5 text-xs font-bold transition duration-200"
                            >
                              <Link2 className="h-3.5 w-3.5" /> Launch Resource <ExternalLink className="h-3 w-3 opacity-60" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <Empty
                title="No Shared Resources Yet"
                text="Submit documentation pages, YouTube walkthroughs, or guides to begin building matches for this skill track!"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default P2PStudyHub;
