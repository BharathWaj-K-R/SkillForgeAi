import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { Sidebar, MobileNav } from "./components/Navbar";
import Tutor from "./pages/Tutor";
import StudyPlan from "./pages/StudyPlan";
import Settings from "./pages/Settings";
import "./styles/global.css";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="app-layout">
          <Sidebar />
          <div className="main-content">
            <MobileNav />
            <Routes>
              <Route path="/" element={<Tutor />} />
              <Route path="/study-plan" element={<StudyPlan />} />
              <Route path="/settings" element={<Settings />} />
              {/* Catch-all back to home */}
              <Route path="*" element={<Tutor />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
