import { Link } from "react-router";
import { SOCIAL_LINKS } from "../mock";

const Footer = ({ minimal = false }) => {
  if (minimal) {
    return (
      <footer className="bg-[#f2f2f2] dark:bg-[#171717] text-[#70757a] dark:text-[#9aa0a6] text-[13px] sm:text-[14px]">
        <div className="px-4 sm:px-6 py-3 border-b border-[#dadce0] dark:border-[#3c4043]">
          Uttar Pradesh, India
        </div>
        <div className="px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/search?tab=about&q=abhinav" className="hover:underline">About</Link>
            <Link to="/search?tab=projects&q=abhinav" className="hover:underline">Projects</Link>
            <Link to="/search?tab=profiles&q=abhinav" className="hover:underline">Profiles</Link>
            <Link to="/search?tab=skills&q=abhinav" className="hover:underline">Skills</Link>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/search?tab=contact&q=abhinav" className="hover:underline">Contact</Link>
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer" className="hover:underline">GitHub</a>
            <a href="/Resume.pdf" download="Abhinav_Chaurasia_Resume.pdf" className="hover:underline">Resume</a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#f2f2f2] dark:bg-[#171717] text-[#70757a] dark:text-[#9aa0a6] text-[14px] mt-auto">
      <div className="px-6 py-4 border-b border-[#dadce0] dark:border-[#3c4043]">
        Crafted with React, Tailwind & Framer Motion - Inspired by Google Search.
      </div>
      <div className="px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/search?tab=about&q=abhinav" className="hover:underline">About</Link>
          <Link to="/profiles/leetcode" className="hover:underline">LeetCode</Link>
          <Link to="/profiles/codechef" className="hover:underline">CodeChef</Link>
          <Link to="/profiles/codeforces" className="hover:underline">Codeforces</Link>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/search?tab=projects&q=abhinav" className="hover:underline">Projects</Link>
          <Link to="/search?tab=contact&q=abhinav" className="hover:underline">Contact</Link>
          <a href="/Resume.pdf" download="Abhinav_Chaurasia_Resume.pdf" className="hover:underline">Resume</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
