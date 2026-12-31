"use client";

import { useTheme, type ThemeMode } from "@/components/theme-provider";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <label className="theme-control">
      <span aria-hidden="true">◐</span>
      <span className="theme-control-label">Theme</span>
      <select
        aria-label="Choose colour theme"
        value={theme}
        onChange={event => setTheme(event.target.value as ThemeMode)}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
