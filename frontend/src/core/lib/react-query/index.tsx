import {
  QueryClient,
  QueryClientProvider as ReactQueryProvider,
} from "@tanstack/react-query";

const QueryClientProvider = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
      },
    },
  });

  return (
    <ReactQueryProvider client={queryClient}>{children}</ReactQueryProvider>
  );
};

export { QueryClientProvider };
