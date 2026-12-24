import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Sun, Moon, Mail, Share2, Code2 } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import AbhinavLogo from "../components/AbhinavLogo";
import SearchBar from "../components/SearchBar";
import AppsMenu from "../components/AppsMenu";
import ProfileMenu from "../components/ProfileMenu";
import ResumeModal from "../components/ResumeModal";
import ShareModal from "../components/ShareModal";
import { useTheme } from "../context/ThemeContext";
import { useStats } from "../context/StatsContext";
import { motion } from "framer-motion";
import { SOCIAL_LINKS } from "../mock";

const Home = () => {
  const { theme, toggleTheme } = useTheme();
  const { profiles, isLive } = useStats();
  const navigate = useNavigate();
  const [resumeOpen, setResumeOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const lc = profiles.find((p) => p.id === "leetcode")?.stats as
    | { solved?: number; contestRating?: number }
    | undefined;
  const cc = profiles.find((p) => p.id === "codechef")?.stats as
    | { stars?: number; rating?: number }
    | undefined;

  const feelingCurious = () => {
    const picks = [
      "abhinav projects",
      "abhinav leetcode",
      "abhinav skills",
      "abhinav github",
      "abhinav codeforces",
      "hire abhinav",
    ];
    const q = picks[Math.floor(Math.random() * picks.length)];
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground transition-colors duration-300 overflow-x-clip">
      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-6 py-3 sm:py-4 text-[14px] sm:text-[15px] font-medium">
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link to="/search?tab=about&q=abhinav" className="hover:underline opacity-90">
            About
          </Link>
          <a
            href="/Resume.pdf"
            download="Abhinav_Chaurasia_Resume.pdf"
            className="sm:hidden hover:underline opacity-90"
          >
            Resume
          </a>
        </div>

        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <a
            href="/Resume.pdf"
            download="Abhinav_Chaurasia_Resume.pdf"
            className="hidden sm:inline hover:underline opacity-90 mr-1"
          >
            Resume
          </a>
          <a href={SOCIAL_LINKS.email} target="_blank" rel="noreferrer" className="hidden sm:inline hover:underline opacity-90 mr-1">
            Gmail
          </a>
          <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer" className="hidden sm:inline hover:underline opacity-90 mr-1">
            GitHub
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition-colors"
          >
            {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            aria-label="Share portfolio QR code"
            title="Share & QR code"
            className="p-2 rounded-full hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition-colors"
          >
            <Share2 className="w-5 h-5" />
          </button>

          <AppsMenu />
          <ProfileMenu onOpenResume={() => setResumeOpen(true)} />
        </div>
      </header>

      {/* Center hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 -mt-4 sm:-mt-10 py-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AbhinavLogo size="xl" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-146 mt-8"
        >
          <SearchBar size="lg" autoFocus showButtons />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex flex-wrap justify-center gap-3 mt-7"
        >
          <button
            onClick={() => navigate("/search?q=abhinav")}
            className="text-[14px] bg-[#f8f9fa] dark:bg-[#303134] hover:border-[#dadce0] dark:hover:border-[#5f6368] hover:shadow-sm border border-transparent text-[#3c4043] dark:text-[#e8eaed] px-4 py-2 rounded transition-all"
          >
            Abhinav Search
          </button>
          <button
            onClick={feelingCurious}
            className="text-[14px] bg-[#f8f9fa] dark:bg-[#303134] hover:border-[#dadce0] dark:hover:border-[#5f6368] hover:shadow-sm border border-transparent text-[#3c4043] dark:text-[#e8eaed] px-4 py-2 rounded transition-all"
          >
            I'm Feeling Curious
          </button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-[13px] text-[#4d5156] dark:text-[#9aa0a6] text-center"
        >
          A search engine that only knows one thing - Abhinav. Try searching anything.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-4 max-w-full"
        >
          <Link
            to="/search?tab=profiles&q=abhinav"
            className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3.5 py-1.5 rounded-2xl sm:rounded-full border border-[#dadce0] dark:border-[#3c4043] bg-[#f8f9fa] dark:bg-[#303134]/60 hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] text-[11px] sm:text-[12px] text-[#3c4043] dark:text-[#bdc1c6] text-center transition"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isLive ? "bg-[#34A853] animate-pulse" : "bg-[#4285F4]"
              }`}
            />
            <Code2 className="w-3.5 h-3.5 text-[#1a73e8] dark:text-[#8ab4f8] shrink-0" />
            <span>
              LeetCode: {lc?.solved ?? 527} solved ({lc?.contestRating ?? 1702}) · CodeChef:{" "}
              {cc?.stars ?? 2}★ ({cc?.rating ?? 1403})
            </span>
          </Link>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-[#f2f2f2] dark:bg-[#171717] text-[#70757a] dark:text-[#9aa0a6] text-[13px] sm:text-[14px]">
        <div className="px-4 sm:px-6 py-3 border-b border-[#dadce0] dark:border-[#3c4043]">
          Uttar Pradesh, India
        </div>
        <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/search?tab=about&q=abhinav" className="hover:underline">About</Link>
            <Link to="/search?tab=projects&q=projects" className="hover:underline">Projects</Link>
            <Link to="/search?tab=skills&q=skills" className="hover:underline">Skills</Link>
            <Link to="/search?tab=contact&q=abhinav" className="hover:underline">Contact</Link>
            <a href="/Resume.pdf" download="Abhinav_Chaurasia_Resume.pdf" className="hover:underline">Resume</a>
          </div>
          <div className="flex items-center gap-5">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="hover:text-[#202124] dark:hover:text-white transition-colors"
            >
              <FaGithub size={18} />
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="hover:text-[#202124] dark:hover:text-white transition-colors"
            >
              <FaLinkedin size={18} />
            </a>
            <a
              href={SOCIAL_LINKS.email}
              aria-label="Email"
              className="hover:text-[#202124] dark:hover:text-white transition-colors"
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>
      </footer>

      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
};

export default Home;