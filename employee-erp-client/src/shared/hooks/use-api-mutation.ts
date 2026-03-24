import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
  type QueryClient,
  type DefaultError,
} from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';

// ─── Invalidation strategies ────────────────────────────────────────────────

type InvalidationEntry =
  | string[]
  | { key: string[]; exact?: boolean }
  | ((queryClient: QueryClient) => void | Promise<void>);

async function applyInvalidations(
  queryClient: QueryClient,
  entries: InvalidationEntry[]
): Promise<void> {
  await Promise.all(
    entries.map((entry) => {
      if (typeof entry === 'function') {
        return entry(queryClient);
      }
      const { key, exact = false } = Array.isArray(entry)
        ? { key: entry }
        : entry;
      return queryClient.invalidateQueries({ queryKey: key, exact });
    })
  );
}

// ─── Shared types ────────────────────────────────────────────────────────────

type HttpMethod = 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type UrlFactory<TVariables> = (variables: TVariables) => string;

interface ToastConfig {
  message: string;
  description?: string;
}

// ─── Config-driven factory ───────────────────────────────────────────────────

interface ApiMutationConfig<TData, TVariables> {
  method: HttpMethod;
  url: string | UrlFactory<TVariables>;
  invalidate?: InvalidationEntry[];
  transformVariables?: (variables: TVariables) => unknown;
  onSuccess?: ToastConfig | ((data: TData, variables: TVariables) => void | Promise<void>);
  onError?: ToastConfig | ((error: DefaultError, variables: TVariables) => void | Promise<void>);
}

export function createApiMutation<TData, TVariables>(
  config: ApiMutationConfig<TData, TVariables>
) {
  return function useApiMutation(
    options?: Omit<
      UseMutationOptions<TData, DefaultError, TVariables>,
      'mutationFn' | 'onSuccess' | 'onError'
    >
  ) {
    const queryClient = useQueryClient();

    return useMutation<TData, DefaultError, TVariables>({
      ...options,

      mutationFn: async (variables: TVariables): Promise<TData> => {
        const resolvedUrl =
          typeof config.url === 'function' ? config.url(variables) : config.url;

        const data = config.transformVariables
          ? config.transformVariables(variables)
          : variables;

        const response = await api.request<TData>({
          method: config.method,
          url: resolvedUrl,
          data,
        });

        return response.data;
      },

      onSuccess: async (
        data,
        variables,
        _onMutateResult,
        _context
      ) => {
        if (config.invalidate?.length) {
          await applyInvalidations(queryClient, config.invalidate);
        }

        if (config.onSuccess) {
          if (typeof config.onSuccess === 'function') {
            await config.onSuccess(data, variables);
          } else {
            toast.success(config.onSuccess.message, {
              description: config.onSuccess.description,
            });
          }
        }
      },

      onError: async (
        error,
        variables,
        _onMutateResult,
        _context
      ) => {
        if (config.onError) {
          if (typeof config.onError === 'function') {
            await config.onError(error, variables);
          } else {
            toast.error(config.onError.message, {
              description: config.onError.description,
            });
          }
        }
      },
    });
  };
}

// ─── Escape-hatch: one-off mutations ────────────────────────────────────────

type UseApiMutationOptions<TData, TVariables> = Omit<
  UseMutationOptions<TData, DefaultError, TVariables>,
  'mutationFn'
> & {
  invalidate?: InvalidationEntry[];
};

export function useApiMutation<TVariables, TData = unknown>(
  method: HttpMethod,
  url: string | UrlFactory<TVariables>,
  options?: UseApiMutationOptions<TData, TVariables>
) {
  const queryClient = useQueryClient();
  const { invalidate, onSuccess, onError, ...mutationOptions } = options ?? {};

  return useMutation<TData, DefaultError, TVariables>({
    ...mutationOptions,

    mutationFn: async (variables: TVariables): Promise<TData> => {
      const resolvedUrl = typeof url === 'function' ? url(variables) : url;

      const response = await api.request<TData>({
        method,
        url: resolvedUrl,
        data: variables,
      });

      return response.data;
    },

    onSuccess: async (
      data,
      variables,
      onMutateResult,
      context
    ) => {
      if (invalidate?.length) {
        await applyInvalidations(queryClient, invalidate);
      }

      await onSuccess?.(data, variables, onMutateResult, context);
    },

    onError: async (
      error,
      variables,
      onMutateResult,
      context
    ) => {
      await onError?.(error, variables, onMutateResult, context);
    },
  });
}