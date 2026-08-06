// Sets up React Query for the whole app.
// QueryClientProvider must wrap every component that uses useQuery or useMutation.

"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  // useState ensures a single QueryClient instance per browser session.
  // Creating it outside useState would create a new one on every render.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // Cache responses for 5 minutes before refetching
            retry: 1, // Retry a failed request once before showing an error
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
