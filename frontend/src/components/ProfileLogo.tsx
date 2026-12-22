import { SiCodechef, SiCodeforces, SiLeetcode } from "react-icons/si";

export type CodingProfileId = "leetcode" | "codechef" | "codeforces";

interface ProfileLogoProps {
  id: CodingProfileId;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: { box: "w-7 h-7", icon: "w-4 h-4" },
  md: { box: "w-9 h-9", icon: "w-5 h-5" },
  lg: { box: "w-10 h-10", icon: "w-5 h-5" },
};

const ProfileLogo = ({ id, size = "sm" }: ProfileLogoProps) => {
  const { box, icon } = SIZE_MAP[size];

  if (id === "leetcode") {
    return (
      <div
        className={`${box} rounded-full bg-[#262626] border border-[#3a3a3a] flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <SiLeetcode className={`${icon} text-[#FFA116]`} />
      </div>
    );
  }

  if (id === "codechef") {
    return (
      <div
        className={`${box} rounded-full bg-[#5B4638] flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <SiCodechef className={`${icon} text-white`} />
      </div>
    );
  }

  return (
    <div
      className={`${box} rounded-full bg-white dark:bg-[#1f1f21] border border-[#dadce0] dark:border-[#3c4043] flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <SiCodeforces className={`${icon} text-[#1F8ACB]`} />
    </div>
  );
};

export default ProfileLogo;
