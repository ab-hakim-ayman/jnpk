"use client";

import { ReactNode } from "react";
import { ThemeProvider } from "@/shared/components/providers/theme-provider";
import { ToastProvider } from "@/shared/components/providers/ToastProvider";
import { AuthInitializer } from "@/features/auth/components/AuthInitializer";

interface ClientProvidersProps {
  children: ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthInitializer>
        <ToastProvider>{children}</ToastProvider>
      </AuthInitializer>
    </ThemeProvider>
  );
}
