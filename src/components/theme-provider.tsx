"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Wraps next-themes with our defaults: toggles the `.dark` class (which our
// globals.css tokens key off) and follows the OS setting by default.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
