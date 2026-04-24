import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { getToken } from "./api";
import Login from "./pages/Login";
import DashboardLayout from "./pages/DashboardLayout";
import Home from "./pages/Home";
import SiteContent from "./pages/SiteContent";
import LandingPage from "./pages/LandingPage";
import Registrations from "./pages/Registrations";
import ReplyPage from "./pages/ReplyPage";
import EventsPage from "./pages/EventsPage";
import UploadPage from "./pages/UploadPage";
import SettingsPage from "./pages/SettingsPage";

function Protected() {
  return getToken() ? <DashboardLayout /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <Protected />
          }
        >
          <Route index element={<Home />} />
          <Route path="site" element={<SiteContent />} />
          <Route path="landing" element={<LandingPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="registrations" element={<Registrations />} />
          <Route path="reply" element={<ReplyPage />} />
          <Route path="uploads" element={<UploadPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
