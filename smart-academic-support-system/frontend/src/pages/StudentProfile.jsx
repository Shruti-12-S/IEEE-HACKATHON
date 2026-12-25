import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ErrorBox } from "../components/State";

const join = (value) => (Array.isArray(value) ? value.join(", ") : "");
const split = (value) => String(value || "").split(",").map((item) => item.trim()).filter(Boolean);

const StudentProfile = () => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    department: user?.department || "",
    interests: join(user?.interests),
    favoriteGenres: join(user?.favoriteGenres),
    favoriteAuthors: join(user?.favoriteAuthors)
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await updateProfile({
        name: form.name,
        department: form.department,
        interests: split(form.interests),
        favoriteGenres: split(form.favoriteGenres),
        favoriteAuthors: split(form.favoriteAuthors)
      });
      setMessage("Profile updated. Recommendations will use your latest interests.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid gap-4 sm:gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <section className="card">
        <h2 className="text-xl sm:text-2xl font-bold text-[#2A2A28]">Student Profile</h2>
        <p className="mt-2 text-xs sm:text-sm text-[#5A5A55]">Keep your interests accurate for better book recommendations and learning support.</p>
        <div className="mt-4 sm:mt-5 space-y-2.5 sm:space-y-3 text-xs sm:text-sm break-all">
          <p><b>Student ID:</b> {user?.studentId || "Not assigned"}</p>
          <p><b>Email:</b> {user?.email}</p>
          <p><b>Role:</b> {user?.role}</p>
        </div>
      </section>
      <form className="card space-y-4" onSubmit={submit}>
        <h3 className="font-bold">Edit preferences</h3>
        {message && <div className="rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 p-3.5 text-sm font-semibold text-[#2A2A28]">{message}</div>}
        {error && <ErrorBox message={error} />}
        <label className="block text-sm font-medium">Name<input className="input mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="block text-sm font-medium">Department<input className="input mt-1" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></label>
        <label className="block text-sm font-medium">Interests<input className="input mt-1" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} placeholder="AI Engineering, Python, Cloud" /></label>
        <label className="block text-sm font-medium">Favorite genres<input className="input mt-1" value={form.favoriteGenres} onChange={(e) => setForm({ ...form, favoriteGenres: e.target.value })} /></label>
        <label className="block text-sm font-medium">Favorite authors<input className="input mt-1" value={form.favoriteAuthors} onChange={(e) => setForm({ ...form, favoriteAuthors: e.target.value })} /></label>
        <button className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-[#2A2A28] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2A2A28]/90">Save profile</button>
      </form>
    </div>
  );
};

export default StudentProfile;
