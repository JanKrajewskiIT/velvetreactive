import { createContext, DEV, getOwner, useContext } from 'solid-js';

import { getReactiveRuntimeConfig } from '../runtime/runtimeConfig.js';
import { createQueryClient } from './queryClient.js';
import type { QueryClient } from './queryTypes.js';

export const QueryClientContext = createContext<QueryClient | null>(null);

let defaultQueryClient: QueryClient | undefined;
let hasWarnedAboutMissingProvider = false;

export const getDefaultQueryClient = (): QueryClient => {
  defaultQueryClient ??= createQueryClient(getReactiveRuntimeConfig().queryClientOptions);
  return defaultQueryClient;
};

export const useQueryClient = (): QueryClient => {
  const contextClient = getOwner() === null ? null : useContext(QueryClientContext);
  if (contextClient !== null) {
    return contextClient;
  }
  if (DEV !== undefined && !hasWarnedAboutMissingProvider) {
    hasWarnedAboutMissingProvider = true;
    console.warn('No QueryClientProvider found; falling back to the process-wide default query client.');
  }
  return getDefaultQueryClient();
};
