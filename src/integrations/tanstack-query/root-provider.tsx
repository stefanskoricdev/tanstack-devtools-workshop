import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

let browserContext:
	| {
			queryClient: QueryClient;
	  }
	| undefined;

function createQueryClient() {
	return new QueryClient();
}

export function getContext() {
	if (import.meta.env.SSR) {
		return {
			queryClient: createQueryClient(),
		};
	}

	if (browserContext) {
		return browserContext;
	}

	browserContext = {
		queryClient: createQueryClient(),
	};

	return browserContext;
}

export default function TanStackQueryProvider({
	children,
	queryClient,
}: {
	children: ReactNode;
	queryClient: QueryClient;
}) {
	return (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);
}
