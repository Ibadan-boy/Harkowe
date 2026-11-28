
import { SunMoon } from "lucide-react";
import { useDarkMode } from "./ThemeChanger";
import { useNavigate } from "react-router-dom";
import AllMenu from "./Menu/AllMenu";

export default function Header({
  editor,
  onWordCount,
  onRemoveBorder,
  enabled,
  onToggle,
}) {
  const { toggleTheme } = useDarkMode();
  const navigate = useNavigate();

  function handleNav() {
    navigate("/allwritings");
  }

  const menuProps = {
    editor,
    onWordCount,
    onRemoveBorder,
    enabled,
    onToggle,
  };

  return (
    <header className="flex items-center py-4 px-6 sticky top-0 z-50 font-calm bg-white transition-colors duration-300">

      {/* Logo and Hamburger Menu */}
      <div className="flex w-full items-center justify-between">

        <div className="flex items-center gap-3">

          <AllMenu {...menuProps} />

          <h1
            onClick={handleNav}
            className="text-2xl sm:text-3xl font-bold font-writing text-green-800 dark:text-green-300 cursor-pointer"
          >
            <span className="text-green-800 dark:text-green-600">
              Har
            </span>
            <span className="text-gray-600 dark:text-gray-300 italic font-bold">
              kowe
            </span>
          </h1>

        </div>

        {/* Theme Toggle */}
        <button
          aria-label="Toggle theme"
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-green-800 transition-colors duration-300"
        >
          <SunMoon className="cursor-pointer transition-transform duration-300 hover:rotate-180" />
        </button>

      </div>
    </header>
  );
}
