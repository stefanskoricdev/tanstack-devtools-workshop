import { type QueryClient, queryOptions } from "@tanstack/react-query";

import { getTrpcClient } from "#/trpc/client";
import type { Profile } from "#/types/profile";

export const profileQueryKey = ["profile"] as const;

function getProfile(): Promise<Profile> {
	return getTrpcClient().then((trpcClient) => trpcClient.profile.get.query());
}

export function profileQueryOptions() {
	return queryOptions({
		queryKey: profileQueryKey,
		queryFn: getProfile,
	});
}

export function invalidateProfileQuery(queryClient: QueryClient) {
	return queryClient.invalidateQueries({ queryKey: profileQueryKey });
}
