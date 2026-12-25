import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { BookOpen, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ErrorBox } from "../components/State";

const ArrowBadge = () => (
  <span
    aria-hidden="true"
    className="ml-2.5 flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full border-[1.75px] border-[#2A2A28] text-[#2A2A28] transition-transform duration-150 group-hover:translate-x-0.5"
  >
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
      <path
        d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
        stroke="#2A2A28"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getInitialCredentials = () => {
    const prefill = location.state?.prefill;
    if (prefill === "student") {
      return { email: "student@sass.edu", password: "student123" };
    }
    if (prefill === "admin") {
      return { email: "admin@sass.edu", password: "admin123" };
    }
    return { email: "", password: "" };
  };

  const [form, setForm] = useState(getInitialCredentials);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState(location.state?.message || "");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === "admin" ? "/admin" : "/student");
    } catch (err) {
      setError(err.message);
    }
  };

  const isAdmin = location.state?.prefill === "admin" || form.email.toLowerCase().includes("admin");

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F5F1E6] text-[#2A2A28]"
      style={{
        backgroundColor: "#F5F1E6",
        backgroundImage:
          "radial-gradient(circle at 12% 18%, rgba(139, 211, 95, 0.35) 0%, transparent 38%), radial-gradient(circle at 88% 82%, rgba(245, 224, 26, 0.32) 0%, transparent 38%), radial-gradient(circle at 84% 16%, rgba(232, 196, 255, 0.42) 0%, transparent 32%)",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      {/* Top Floating Brand Bar */}
      <header className="px-3 sm:px-6 pt-3 sm:pt-5">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between rounded-full border-2 border-[#2A2A28] bg-white/95 px-3 sm:px-6 py-2 sm:py-2.5 shadow-[0_8px_24px_rgba(42,42,40,0.08)] backdrop-blur-md">
          <Link to="/" className="group flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-[#F5E01A] border-2 border-[#2A2A28] shadow-[2px_2px_0px_#2A2A28] transition-transform duration-200 group-hover:-rotate-6">
              <BookOpen className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-[#2A2A28]" strokeWidth={2.5} />
            </div>
            <span
              className="text-[17px] sm:text-[22px] font-extrabold tracking-tight leading-none text-[#2A2A28]"
              style={{ fontFamily: '"Shantell Sans", Inter, cursive, sans-serif' }}
            >
              Campus
              <span className="ml-0.5 inline-block -rotate-1 rounded-md sm:rounded-lg border-2 border-[#2A2A28] bg-[#8BD35F] px-1 sm:px-1.5 py-0.5 shadow-[2px_2px_0px_#2A2A28]">
                Shelf
              </span>
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F1E6] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#2A2A28] transition hover:bg-[#E8C4FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Home</span>
          </Link>
        </div>
      </header>

      {/* Main Auth Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#2A2A28] bg-white p-6 sm:p-8 shadow-[6px_6px_0px_#2A2A28]">
          <div className="mb-6">
            <span
              className="inline-block -rotate-1 rounded-full bg-[#E8C4FF] px-3 py-1 text-xs font-bold text-[#2A2A28]"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {isAdmin ? "Admin Console" : "Student Portal"}
            </span>
            <h1
              className="mt-3 text-[30px] sm:text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#2A2A28]"
              style={{ fontFamily: '"Shantell Sans", Inter, cursive, sans-serif' }}
            >
              Welcome back!
            </h1>
            <p className="mt-1.5 text-sm font-medium text-[#5A5A55]">
              Use demo credentials or your registered account to continue.
            </p>
          </div>

          {successMsg && (
            <div className="mb-4 rounded-2xl border-2 border-[#2A2A28]/20 bg-[#98E8A8]/45 p-3.5 text-sm font-semibold text-[#2A2A28]">
              {successMsg}
            </div>
          )}

          {error && (
            <div className="mb-4">
              <ErrorBox message={error} />
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-bold text-[#2A2A28]">
              Email
              <input
                className="mt-1.5 w-full rounded-xl border-2 border-[#2A2A28]/25 bg-[#F5F1E6]/50 px-3.5 py-2.5 text-sm font-medium text-[#2A2A28] outline-none transition focus:border-[#2A2A28] focus:bg-white focus:ring-2 focus:ring-[#8BD35F]/50"
                type="email"
                placeholder="you@university.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>

            <label className="block text-sm font-bold text-[#2A2A28]">
              <div className="flex items-center justify-between">
                <span>Password</span>
                {!isAdmin && (
                  <Link
                    className="text-xs font-bold text-[#0369A1] underline decoration-2 underline-offset-2 hover:opacity-80"
                    to="/forgot-password"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <input
                className="mt-1.5 w-full rounded-xl border-2 border-[#2A2A28]/25 bg-[#F5F1E6]/50 px-3.5 py-2.5 text-sm font-medium text-[#2A2A28] outline-none transition focus:border-[#2A2A28] focus:bg-white focus:ring-2 focus:ring-[#8BD35F]/50"
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </label>

            <button
              type="submit"
              className="group mt-2 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#8BD35F] px-6 text-[15px] font-bold text-[#2A2A28] transition-all duration-150 hover:brightness-95 active:scale-[0.98]"
            >
              <span>Log in</span>
              <ArrowBadge />
            </button>
          </form>

          {!isAdmin && (
            <p className="mt-6 border-t border-[#2A2A28]/10 pt-5 text-center text-sm font-medium text-[#5A5A55]">
              New to CampusShelf?{" "}
              <Link
                className="font-bold text-[#2A2A28] underline decoration-[#F5E01A] decoration-4 underline-offset-4 hover:decoration-[#8BD35F] transition-colors"
                to="/register"
              >
                Create an account
              </Link>
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

export default Login;
