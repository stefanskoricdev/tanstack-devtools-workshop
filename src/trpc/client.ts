import { createIsomorphicFn } from "@tanstack/react-start";
import {
	createTRPCClient,
	httpBatchStreamLink,
	TRPCClientError,
	unstable_localLink,
} from "@trpc/client";

import { createTrpcContext } from "./context";
import type { AppRouter } from "./router";
import { appRouter } from "./router";

type TrpcClient = ReturnType<typeof createTRPCClient<AppRouter>>;

interface TrpcClientOptions {
	url?: string;
}

let trpcClient: TrpcClient | undefined;

function createServerClient(): TrpcClient {
	return createTRPCClient<AppRouter>({
		links: [
			unstable_localLink({
				router: appRouter,
				createContext: createTrpcContext,
			}),
		],
	});
}

function createBrowserClient(url: string): TrpcClient {
	return createTRPCClient<AppRouter>({
		links: [
			httpBatchStreamLink({
				url,
			}),
		],
	});
}

const makeTrpcClient = createIsomorphicFn()
	.server(() => createServerClient())
	.client(() => createBrowserClient("/trpc"));

export async function getTrpcClient(
	options: TrpcClientOptions = {},
): Promise<TrpcClient> {
	if (import.meta.env.SSR) {
		return makeTrpcClient() as TrpcClient;
	}

	const url = options.url ?? "/trpc";

	if (url !== "/trpc") {
		return createBrowserClient(url);
	}

	if (trpcClient) {
		return trpcClient;
	}

	trpcClient = makeTrpcClient() as TrpcClient;

	return trpcClient;
}

export { TRPCClientError };
