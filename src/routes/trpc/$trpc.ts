import { createFileRoute } from "@tanstack/react-router";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

import { createTrpcContext } from "#/trpc/context";
import { appRouter } from "#/trpc/router";

async function handleTrpcRequest(request: Request): Promise<Response> {
	return fetchRequestHandler({
		endpoint: "/trpc",
		req: request,
		router: appRouter,
		createContext: createTrpcContext,
		onError:
			import.meta.env.DEV && !import.meta.env.TEST
				? ({ error, path }) => {
						console.error(`tRPC failed on ${path ?? "unknown"}:`, error);
					}
				: undefined,
	});
}

export const Route = createFileRoute("/trpc/$trpc")({
	server: {
		handlers: {
			GET: ({ request }) => handleTrpcRequest(request),
			POST: ({ request }) => handleTrpcRequest(request),
		},
	},
});
