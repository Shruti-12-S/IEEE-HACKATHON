import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import DashboardLayout from "./layouts/DashboardLayout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

// Route-level code splitting keeps the initial bundle small and fast.
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const BookSearch = lazy(() => import("./pages/BookSearch"));
const BookDetails = lazy(() => import("./pages/BookDetails"));
const MyIssuedBooks = lazy(() => import("./pages/MyIssuedBooks"));
const Recommendations = lazy(() => import("./pages/Recommendations"));
const RoadmapGenerator = lazy(() => import("./pages/RoadmapGenerator"));
const ProgressTracker = lazy(() => import("./pages/ProgressTracker"));
const StudentReservations = lazy(() => import("./pages/StudentReservations"));
const Notifications = lazy(() => import("./pages/Notifications"));
const StudentProfile = lazy(() => import("./pages/StudentProfile"));
const P2PStudyHub = lazy(() => import("./pages/P2PStudyHub"));
const ShadowLibrary = lazy(() => import("./pages/ShadowLibrary"));
const AdminBooks = lazy(() => import("./pages/AdminBooks"));
const AdminIssues = lazy(() => import("./pages/AdminIssues"));
const AdminReservations = lazy(() => import("./pages/AdminReservations"));
const AdminOverdue = lazy(() => import("./pages/AdminOverdue"));
const AdminStudents = lazy(() => import("./pages/AdminStudents"));
const AdminAuditLogs = lazy(() => import("./pages/AdminAuditLogs"));
const Reports = lazy(() => import("./pages/Reports"));
const NotFound = lazy(() => import("./pages/NotFound"));

const PageLoader = () => (
  <div className="flex min-h-[240px] items-center justify-center p-8 text-sm font-semibold text-[#5A5A55]">
    Loading page...
  </div>
);

const Protected = ({ role, children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F1E6] p-8 text-sm font-bold text-[#2A2A28]">
        Loading CampusShelf...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === "admin" ? "/admin" : "/student"} replace />;
  return children;
};

const App = () => (
  <ErrorBoundary>
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route element={<Protected><DashboardLayout /></Protected>}>
        <Route path="/student" element={<Protected role="student"><StudentDashboard /></Protected>} />
        <Route path="/books" element={<Protected role="student"><BookSearch /></Protected>} />
        <Route path="/books/:id" element={<Protected><BookDetails /></Protected>} />
        <Route path="/issued" element={<Protected role="student"><MyIssuedBooks /></Protected>} />
        <Route path="/my-reservations" element={<Protected role="student"><StudentReservations /></Protected>} />
        <Route path="/recommendations" element={<Protected role="student"><Recommendations /></Protected>} />
        <Route path="/roadmaps" element={<Protected role="student"><RoadmapGenerator /></Protected>} />
        <Route path="/progress" element={<Protected role="student"><ProgressTracker /></Protected>} />
        <Route path="/p2p-study" element={<Protected role="student"><P2PStudyHub /></Protected>} />
        <Route path="/p2p-books" element={<Protected role="student"><ShadowLibrary /></Protected>} />
        <Route path="/notifications" element={<Protected role="student"><Notifications /></Protected>} />
        <Route path="/profile" element={<Protected role="student"><StudentProfile /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
        <Route path="/admin/books" element={<Protected role="admin"><AdminBooks /></Protected>} />
        <Route path="/admin/issues" element={<Protected role="admin"><AdminIssues /></Protected>} />
        <Route path="/admin/reservations" element={<Protected role="admin"><AdminReservations /></Protected>} />
        <Route path="/admin/overdue" element={<Protected role="admin"><AdminOverdue /></Protected>} />
        <Route path="/admin/students" element={<Protected role="admin"><AdminStudents /></Protected>} />
        <Route path="/admin/audit-logs" element={<Protected role="admin"><AdminAuditLogs /></Protected>} />
        <Route path="/admin/reports" element={<Protected role="admin"><Reports /></Protected>} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  </ErrorBoundary>
);

export default App;
