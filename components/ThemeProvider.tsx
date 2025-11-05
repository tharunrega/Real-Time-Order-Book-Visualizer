"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  // Apply dark/light mode class to root element
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div
      className={clsx(
        "min-h-screen transition-colors duration-500",
        theme === "dark"
          ? "bg-neutral-950 text-neutral-100"
          : "bg-neutral-100 text-neutral-900"
      )}
    >
      {/* Pass theme + toggle to children via context */}
      <ThemeContext.Provider value={{ theme, setTheme }}>
        {children}
      </ThemeContext.Provider>
    </div>
  );
}

// Create a context for theme access across components
import { createContext, useContext } from "react";

interface ThemeContextType {
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "dark",
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);
