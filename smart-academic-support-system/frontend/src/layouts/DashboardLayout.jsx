import { BarChart3, Bell, BookMarked, BookOpen, Bot, CalendarDays, ClipboardList, Clock, History, Home, LibraryBig, LogOut, Menu, Search, Sparkles, Target, Timer, UserRound, Users, X, Send, Share2 } from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import StudyBotMascot from "../components/StudyBotMascot";

const studentNav = [
  ["/student", Home, "Dashboard"],
  ["/books", Search, "Search Books"],
  ["/issued", BookMarked, "My Books"],
  ["/my-reservations", Timer, "Reservations"],
  ["/recommendations", Sparkles, "Recommendations"],
  ["/roadmaps", Target, "Roadmaps"],
  ["/progress", ClipboardList, "Progress"],
  ["/p2p-study", Users, "P2P Study Hub"],
  ["/p2p-books", Share2, "Shadow Library"],
  ["/notifications", Bell, "Notifications"],
  ["/profile", UserRound, "Profile"]
];

const adminNav = [
  ["/admin", Home, "Dashboard"],
  ["/admin/books", LibraryBig, "Books"],
  ["/admin/issues", Users, "Issue Requests"],
  ["/admin/reservations", BookMarked, "Reservations"],
  ["/admin/overdue", Timer, "Overdue"],
  ["/admin/students", UserRound, "Students"],
  ["/admin/audit-logs", History, "Audit Log"],
  ["/admin/reports", BarChart3, "Reports"]
];

const INTERNAL_ROUTE_LINKS = {
  "search books": "/books",
  "library catalog": "/books",
  "my books": "/issued",
  "issued books": "/issued",
  "reservations": "/my-reservations",
  "recommendations": "/recommendations",
  "roadmaps": "/roadmaps",
  "roadmap": "/roadmaps",
  "progress tracker": "/progress",
  "study circles": "/p2p-study",
  "p2p study hub": "/p2p-study",
  "shadow library": "/p2p-books",
  "notifications": "/notifications",
  "profile": "/profile"
};

const KNOWN_DOMAINS = {
  "docs.python.org": "https://docs.python.org/3/",
  "developer.mozilla.org": "https://developer.mozilla.org/",
  "freecodecamp.org": "https://www.freecodecamp.org/",
  "kaggle.com": "https://www.kaggle.com/",
  "scikit-learn.org": "https://scikit-learn.org/stable/user_guide.html",
  "khanacademy.org": "https://www.khanacademy.org/",
  "ocw.mit.edu": "https://ocw.mit.edu/",
  "arxiv.org": "https://arxiv.org/",
  "github.com": "https://github.com/"
};

const linkifyText = (text = "", keyPrefix = "", onNavigate) => {
  const urlPattern = /(https?:\/\/[^\s)]+|(?:docs\.python\.org|developer\.mozilla\.org|freecodecamp\.org|kaggle\.com|scikit-learn\.org|khanacademy\.org|ocw\.mit\.edu|arxiv\.org|github\.com)(?:\/[^\s)]*)?)/gi;
  return text.split(urlPattern).map((part, idx) => {
    if (!part) return null;
    if (/^https?:\/\//i.test(part)) {
      const cleanUrl = part.replace(/[.,;!?]+$/, "");
      const trailing = part.slice(cleanUrl.length);
      return (
        <span key={`${keyPrefix}-u-${idx}`}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0369A1] underline decoration-[#6EC1FF] decoration-2 underline-offset-2 hover:opacity-80"
          >
            {cleanUrl.replace(/^https?:\/\/(www\.)?/, "")}
          </a>
          {trailing}
        </span>
      );
    }
    const lower = part.toLowerCase().replace(/[.,;!?]+$/, "");
    const baseDomain = Object.keys(KNOWN_DOMAINS).find((d) => lower === d || lower.startsWith(`${d}/`));
    if (baseDomain) {
      const href = lower === baseDomain ? KNOWN_DOMAINS[baseDomain] : `https://${part.replace(/[.,;!?]+$/, "")}`;
      return (
        <a
          key={`${keyPrefix}-d-${idx}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#0369A1] underline decoration-[#6EC1FF] decoration-2 underline-offset-2 hover:opacity-80"
        >
          {part}
        </a>
      );
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{part}</span>;
  });
};

const renderInline = (text = "", onNavigate) => {
  const tokens = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    // Markdown link [label](url)
    const mdLink = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+|\/[^)]+)\)$/);
    if (mdLink) {
      const [, label, href] = mdLink;
      if (href.startsWith("/")) {
        return (
          <Link
            key={idx}
            to={href}
            onClick={onNavigate}
            className="font-bold text-[#0369A1] underline decoration-[#8BD35F] decoration-2 underline-offset-2 hover:opacity-80"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#0369A1] underline decoration-[#6EC1FF] decoration-2 underline-offset-2 hover:opacity-80"
        >
          {label}
        </a>
      );
    }
    // Bold text (auto-link CampusShelf pages & URLs!)
    if (token.startsWith("**") && token.endsWith("**")) {
      const inner = token.slice(2, -2);
      const route = INTERNAL_ROUTE_LINKS[inner.trim().toLowerCase()];
      if (route) {
        return (
          <Link
            key={idx}
            to={route}
            onClick={onNavigate}
            className="font-bold text-[#0369A1] underline decoration-[#8BD35F] decoration-2 underline-offset-2 hover:opacity-80"
          >
            {inner}
          </Link>
        );
      }
      return (
        <strong key={idx} className="font-bold text-[#2A2A28]">
          {linkifyText(inner, `b-${idx}`, onNavigate)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code key={idx} className="rounded bg-[#F5F1E6] px-1.5 py-0.5 font-mono text-[12px] text-[#0369A1]">
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {linkifyText(token.slice(1, -1), `i-${idx}`, onNavigate)}
        </em>
      );
    }
    return <span key={idx}>{linkifyText(token, `p-${idx}`, onNavigate)}</span>;
  });
};

const FormattedMessage = ({ content = "", onNavigate }) => {
  const lines = String(content).split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const bulletMatch = trimmed.match(/^[-*]\s+(.*)/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5FA83A]" />
              <span>{renderInline(bulletMatch[1], onNavigate)}</span>
            </div>
          );
        }
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numberedMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="shrink-0 font-bold text-[#0369A1]">{numberedMatch[1]}.</span>
              <span>{renderInline(numberedMatch[2], onNavigate)}</span>
            </div>
          );
        }
        return <p key={i}>{renderInline(trimmed, onNavigate)}</p>;
      })}
    </div>
  );
};

const PAGE_TIPS = {
  "/student": {
    tip: "Need a study boost? Ask me to build a roadmap!",
    chips: ["Suggest books for AI engineering", "Project ideas for MERN", "Learn Python"]
  },
  "/books": {
    tip: "Not sure what to pick? Tell me your course topic!",
    chips: ["Recommend a beginner Python book", "Best books for DSA", "Books on cloud computing"]
  },
  "/issued": {
    tip: "Tip: Renew early to avoid late fines!",
    chips: ["How can I plan my reading schedule?", "Summarize my study priorities", "Book renewal tips"]
  },
  "/recommendations": {
    tip: "Want deeper picks? Ask me by skill or goal!",
    chips: ["Suggest books for AI engineering", "UI/UX design reading list", "Data Science starter books"]
  },
  "/roadmaps": {
    tip: "I can suggest capstone ideas for any skill!",
    chips: ["Project ideas for MERN", "Python roadmap tips", "Machine Learning capstone ideas"]
  },
  "/progress": {
    tip: "Small daily wins keep your streak alive!",
    chips: ["How to stay consistent studying?", "Break down my weekly goals", "Interview prep checklist"]
  },
  "/p2p-study": {
    tip: "Studying with peers boosts retention!",
    chips: ["Fun group quiz ideas", "How to run a study circle?", "Project ideas for teams"]
  }
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [adminAlerts, setAdminAlerts] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const nav = user?.role === "admin" ? adminNav : studentNav;

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
  const timeLabel = now.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const [chatOpen, setChatOpen] = useState(false);
  const [botMood, setBotMood] = useState("happy");
  const [tipDismissed, setTipDismissed] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      content: "Welcome. I am the CampusShelf Academic Advisor. Ask for library books, structured skill roadmaps, study plans, or project ideas."
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const currentTip = PAGE_TIPS[location.pathname] || PAGE_TIPS["/student"];

  useEffect(() => {
    setTipDismissed(false);
  }, [location.pathname]);

  const triggerExcited = () => {
    setBotMood("excited");
    setTimeout(() => setBotMood("happy"), 1800);
  };

  const handleSend = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput;
    setChatInput("");
    setChatError("");
    const nextMessages = [...chatMessages, { role: "user", content: msg }];
    setChatMessages(nextMessages);
    setChatLoading(true);
    setBotMood("thinking");
    try {
      const data = await api("/ai/chat", {
        method: "POST",
        body: { message: msg, history: chatMessages.slice(-6) }
      });
      setChatMessages([
        ...nextMessages,
        { role: "assistant", content: data.reply, provider: data.provider, matchedBooks: data.matchedBooks || [] }
      ]);
      triggerExcited();
    } catch (err) {
      setChatError(err.message);
      setBotMood("happy");
    } finally {
      setChatLoading(false);
    }
  };

  const handleSendSuggested = async (suggestedMsg) => {
    setChatError("");
    const nextMessages = [...chatMessages, { role: "user", content: suggestedMsg }];
    setChatMessages(nextMessages);
    setChatLoading(true);
    setBotMood("thinking");
    try {
      const data = await api("/ai/chat", {
        method: "POST",
        body: { message: suggestedMsg, history: chatMessages.slice(-6) }
      });
      setChatMessages([
        ...nextMessages,
        { role: "assistant", content: data.reply, provider: data.provider, matchedBooks: data.matchedBooks || [] }
      ]);
      triggerExcited();
    } catch (err) {
      setChatError(err.message);
      setBotMood("happy");
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      const fetchAdminAlerts = () => {
        api("/issues/stats")
          .then((stats) => setAdminAlerts((stats.pending || 0) + (stats.overdue || 0)))
          .catch(() => setAdminAlerts(0));
      };
      fetchAdminAlerts();
      const interval = setInterval(fetchAdminAlerts, 15000);
      return () => clearInterval(interval);
    }

    if (user?.role !== "student") return;

    const fetchUnread = () => {
      api("/notifications")
        .then((items) => setUnread(items.filter((item) => !item.read).length))
        .catch(() => setUnread(0));
    };

    fetchUnread();

    const interval = setInterval(fetchUnread, 4000);
    window.addEventListener("notificationsUpdated", fetchUnread);

    return () => {
      clearInterval(interval);
      window.removeEventListener("notificationsUpdated", fetchUnread);
    };
  }, [user?.role]);

  const isAdmin = user?.role === "admin";

  const doLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div
      className="min-h-screen bg-[#F5F1E6] text-[#2A2A28] lg:flex"
      style={{ backgroundColor: "#F5F1E6" }}
    >
      {/* Mobile backdrop overlay */}
      {open && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-[#2A2A28]/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`${open ? "flex" : "hidden"} fixed inset-y-0 left-0 z-30 w-64 flex-col justify-between border-r border-[#2A2A28]/10 bg-white p-5 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:flex`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-[#2A2A28]/20 bg-[#F5E01A] p-2.5 text-[#2A2A28]">
                <BookOpen className="h-5 w-5" strokeWidth={2.3} />
              </div>
              <div>
                <p className="font-bold leading-tight tracking-tight text-[#2A2A28]">CampusShelf</p>
                <p className="text-xs font-medium text-[#5A5A55]">
                  {isAdmin ? "Admin Console" : "Student Portal"}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-[#5A5A55] hover:bg-[#F5F1E6] hover:text-[#2A2A28] lg:hidden"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-8 space-y-1">
            {nav.map(([to, Icon, label]) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-[#8BD35F]/25 text-[#2A2A28] font-semibold"
                      : "text-[#5A5A55] font-medium hover:bg-[#F5F1E6] hover:text-[#2A2A28]"
                  }`
                }
                onClick={() => setOpen(false)}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" /> {label}
                </span>
                {isAdmin && to === "/admin/issues" && adminAlerts > 0 && (
                  <span className="rounded-full bg-[#FF7A5C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {adminAlerts}
                  </span>
                )}
                {!isAdmin && to === "/notifications" && unread > 0 && (
                  <span className="rounded-full bg-[#FF7A5C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {unread}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {user?.role === "student" && (
            <Link
              to="/roadmaps"
              className="mt-7 block rounded-2xl bg-[#2A2A28] p-4 text-[#F5F1E6] transition hover:bg-[#2A2A28]/90"
              onClick={() => setOpen(false)}
            >
              <div className="inline-flex rounded-lg bg-[#F5E01A] p-1.5 text-[#2A2A28]">
                <Bot className="h-4 w-4" />
              </div>
              <p className="mt-2.5 text-sm font-bold text-white">AI Study Assistant</p>
              <p className="mt-1 text-xs text-[#F5F1E6]/75">Roadmaps, book picks &amp; study help.</p>
            </Link>
          )}
        </div>

        <div className="mt-6 rounded-xl border border-[#2A2A28]/10 bg-[#F5F1E6]/70 p-3.5">
          <p className="text-xs font-bold text-[#2A2A28]">
            {isAdmin ? "Signed in as Admin" : "Student Account"}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#5A5A55]">{user?.email}</p>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[#2A2A28]/10 bg-[#F5F1E6]/90 px-3.5 py-2.5 backdrop-blur sm:px-4 sm:py-3 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-label="Open menu"
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#2A2A28]/15 bg-white p-2 text-[#2A2A28] lg:hidden"
              onClick={() => setOpen(!open)}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#5A5A55] sm:text-xs">Welcome back</p>
              <h1 className="truncate text-base font-bold text-[#2A2A28] sm:text-xl">{user?.name}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2.5 rounded-xl border border-[#2A2A28]/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2A2A28] shadow-sm">
              <span className="inline-flex items-center gap-1.5 text-[#5A5A55]">
                <CalendarDays className="h-3.5 w-3.5 text-[#0369A1]" />
                {dateLabel}
              </span>
              <span className="h-3.5 w-px bg-[#2A2A28]/15" />
              <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] tabular-nums text-[#2A2A28]">
                <Clock className="h-3.5 w-3.5 text-[#4D8B2A]" />
                {timeLabel}
              </span>
            </div>
            {user?.role === "student" ? (
              <Link
                to="/notifications"
                className="relative rounded-full border border-[#2A2A28]/10 bg-white p-2 text-[#5A5A55] transition hover:bg-[#F5E01A]/35 hover:text-[#2A2A28]"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-[#FF7A5C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {unread}
                  </span>
                )}
              </Link>
            ) : (
              <Link
                to="/admin/issues"
                className="relative rounded-full border border-[#2A2A28]/10 bg-white p-2 text-[#5A5A55] transition hover:bg-[#F5E01A]/35 hover:text-[#2A2A28]"
                title="Pending & overdue alerts"
                aria-label="Pending and overdue alerts"
              >
                <Bell className="h-4 w-4" />
                {adminAlerts > 0 && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-[#FF7A5C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {adminAlerts}
                  </span>
                )}
              </Link>
            )}
            <button
              aria-label="Logout"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A2A28]/15 bg-white px-2.5 py-2 text-sm font-semibold text-[#2A2A28] transition hover:bg-[#F5E01A]/35 sm:px-4"
              onClick={doLogout}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>
        <div className={`p-3.5 sm:p-4 lg:p-8 ${user?.role === "student" ? "pb-24 sm:pb-8" : ""}`}>
          <Outlet />
        </div>
      </main>

      {/* Floating AI Chat Assistant */}
      {user?.role === "student" && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
          {chatOpen && (
            <div className="mb-3 flex h-[min(520px,calc(100dvh-7.5rem))] w-[calc(100vw-2rem)] sm:w-[420px] flex-col rounded-2xl border border-[#2A2A28]/15 bg-white shadow-2xl transition-all duration-300">
              {/* Header */}
              <div className="flex items-center justify-between rounded-t-2xl bg-[#2A2A28] px-4 py-3 text-white">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8BD35F]/20">
                    <StudyBotMascot className="h-9 w-9" showShadow={false} mood={botMood} />
                  </div>
                  <div>
                    <p className="font-bold text-sm tracking-tight">CampusShelf Advisor</p>
                    <p className="text-[11px] text-[#8BD35F] font-medium">
                      {botMood === "thinking" ? "Processing request..." : botMood === "excited" ? "Response ready" : "Online"}
                    </p>
                  </div>
                </div>
                <button aria-label="Close chat" className="rounded-lg p-1 text-[#F5F1E6]/70 hover:bg-white/10 hover:text-white" onClick={() => setChatOpen(false)}>
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F5F1E6]/60">
                {chatMessages.map((item, index) => (
                  <div key={index} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`${item.role === 'user' ? 'max-w-[82%] bg-[#2A2A28] text-white rounded-br-sm' : 'max-w-[92%] bg-white text-[#2A2A28] border border-[#2A2A28]/10 rounded-bl-sm'} rounded-2xl px-4 py-3 text-[13.5px] shadow-sm`}>
                      {item.role === "assistant" ? (
                        <FormattedMessage content={item.content} onNavigate={() => setChatOpen(false)} />
                      ) : (
                        <p className="whitespace-pre-wrap">{item.content}</p>
                      )}
                      {item.matchedBooks?.length > 0 && (
                        <div className="mt-3 space-y-1.5 border-t border-[#2A2A28]/10 pt-2.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A55]">
                            In CampusShelf Library ({item.matchedBooks.length})
                          </p>
                          {item.matchedBooks.map((book) => (
                            <Link
                              key={book._id}
                              to={book.path || `/books/${book._id}`}
                              onClick={() => setChatOpen(false)}
                              className="group flex items-center justify-between gap-2.5 rounded-xl border border-[#2A2A28]/10 bg-[#F5F1E6]/60 px-3 py-2 text-left transition hover:border-[#2A2A28]/30 hover:bg-[#F5E01A]/20"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[12.5px] font-bold text-[#2A2A28] group-hover:text-[#0369A1] transition-colors">
                                  {book.title}
                                </p>
                                <p className="truncate text-[11px] text-[#5A5A55]">
                                  {book.author} · {book.category}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  book.availableCopies > 0
                                    ? "bg-[#8BD35F]/25 text-[#2F6B1E]"
                                    : "bg-[#FF7A5C]/20 text-[#B42318]"
                                }`}
                              >
                                {book.availableCopies > 0 ? `${book.availableCopies} avail` : "Reserve"}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                      {item.provider && (
                        <span className="mt-2 block border-t border-[#2A2A28]/10 pt-1 text-[9.5px] font-medium uppercase tracking-wider text-[#5A5A55] text-right">
                          {item.provider === "fallback" ? "CampusShelf Assistant" : `via ${item.provider}`}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white text-[#5A5A55] border border-[#2A2A28]/10 rounded-2xl rounded-bl-none px-4 py-2.5 text-sm shadow-sm">
                      Thinking...
                    </div>
                  </div>
                )}
                {chatError && (
                  <div className="text-xs text-[#B42318] bg-[#FF7A5C]/15 p-2 rounded-lg text-center">
                    {chatError}
                  </div>
                )}
              </div>

              {/* Quick Suggestions (dynamic per page) */}
              <div className="border-t border-[#2A2A28]/10 bg-white p-2 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
                {currentTip.chips.map((item) => (
                  <button
                    key={item}
                    onClick={() => handleSendSuggested(item)}
                    className="rounded-full bg-[#F5F1E6] border border-[#2A2A28]/10 px-3 py-1 text-[11px] font-medium text-[#2A2A28] hover:bg-[#F5E01A]/45 transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-[#2A2A28]/10 bg-white rounded-b-2xl flex gap-2">
                <input
                  className="input flex-1 py-1.5"
                  placeholder="Type your question..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  disabled={chatLoading}
                />
                <button
                  className="inline-flex items-center justify-center rounded-lg bg-[#8BD35F] px-3 py-1.5 text-[#2A2A28] font-bold hover:brightness-95 disabled:opacity-50"
                  onClick={handleSend}
                  disabled={chatLoading || !chatInput.trim()}
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Floating Animated Mascot Toggle + Context-aware Bubble */}
          <div className="flex items-end gap-1.5">
            {!chatOpen && !tipDismissed && (
              <div className="relative mb-7 hidden max-w-[210px] rounded-2xl border-2 border-[#2A2A28] bg-white px-3 py-2 text-[11.5px] font-semibold leading-snug text-[#2A2A28] shadow-[3px_3px_0px_#2A2A28] sm:block">
                <button
                  type="button"
                  aria-label="Dismiss tip"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTipDismissed(true);
                  }}
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-[#2A2A28] bg-[#F5E01A] text-[10px] font-bold text-[#2A2A28]"
                >
                  ×
                </button>
                <button
                  type="button"
                  className="text-left"
                  onClick={() => {
                    setChatOpen(true);
                    triggerExcited();
                  }}
                >
                  {currentTip.tip}
                </button>
              </div>
            )}

            <button
              onClick={() => {
                setChatOpen((prev) => {
                  const next = !prev;
                  if (next) triggerExcited();
                  return next;
                });
              }}
              onDoubleClick={triggerExcited}
              className="group relative flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 focus:outline-none"
              title="Ask Leafy — AI Study Buddy"
              aria-label="Toggle AI Study Assistant"
            >
              {chatOpen ? (
                <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-[#2A2A28] bg-[#2A2A28] text-white shadow-xl">
                  <X className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
              ) : (
                <StudyBotMascot className="h-16 w-16 sm:h-24 sm:w-24 drop-shadow-md" mood={botMood} />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
