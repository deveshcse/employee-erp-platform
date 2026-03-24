import { useQuery, type UseQueryOptions, type DefaultError } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';

// ─── Shared types ────────────────────────────────────────────────────────────

type UrlFactory<TVariables> = (variables: TVariables) => string;
type ParamsFactory<TVariables> = (variables: TVariables) => Record<string, unknown>;

interface ToastConfig {
  message: string;
  description?: string;
}

// ─── Config-driven factory ───────────────────────────────────────────────────

interface ApiQueryConfig<TData, TVariables = void> {
  /** Static URL or a factory that derives the URL from variables */
  url: string | UrlFactory<TVariables>;
  /**
   * Must include dynamic segments so per-record caching works correctly.
   * For listing hooks pass all filter/pagination/sort variables so that
   * each unique param combination gets its own cache entry.
   *
   *   queryKey: (v) => ['products', String(v.page), v.search ?? '']
   *
   * Or spread the whole variables object if it is a flat primitive map:
   *
   *   queryKey: (v) => ['products', ...Object.values(v).map(String)]
   */
  queryKey: (variables: TVariables) => string[];
  /**
   * Query-string params sent with every request.
   * Keeps the `url` field clean — no manual string interpolation needed.
   *
   *   params: (v) => ({ page: v.page, limit: v.limit, q: v.search })
   *
   * Undefined / null values are automatically stripped by axios.
   */
  params?: ParamsFactory<TVariables>;
  /** Optional transform applied to raw response data before returning */
  select?: (data: TData) => TData;
  /** Show an error toast on fetch failure without any call-site boilerplate */
  onError?: ToastConfig | ((error: DefaultError) => void);
}

/**
 * Builds a reusable, type-safe query hook from a config object.
 *
 * ── Point query ──────────────────────────────────────────────────────────────
 *   const useGetUser = createApiQuery<User, { id: string }>({
 *     url: ({ id }) => `/users/${id}`,
 *     queryKey: ({ id }) => ['users', id],
 *     onError: { message: 'Failed to load user' },
 *   });
 *
 *   const { data, isLoading } = useGetUser({ id: '123' });
 *
 * ── Listing query ─────────────────────────────────────────────────────────────
 *   const useProducts = createApiQuery<ProductListResponse, ProductListVars>({
 *     url: '/products',
 *     queryKey: (v) => ['products', String(v.page), v.search ?? '', v.sortBy ?? ''],
 *     params: (v) => v,          // axios strips undefined values automatically
 *     onError: { message: 'Failed to load products' },
 *   });
 *
 *   const { data } = useProducts({ page: 1, limit: 20, search: 'widget' });
 */
export function createApiQuery<TData, TVariables = void>(
  config: ApiQueryConfig<TData, TVariables>
) {
  return function useApiQuery(
    variables: TVariables,
    options?: Omit<
      UseQueryOptions<TData, DefaultError, TData, string[]>,
      'queryKey' | 'queryFn' | 'select' | 'throwOnError'
    >
  ) {
    const resolvedUrl =
      typeof config.url === 'function' ? config.url(variables) : config.url;

    const resolvedParams = config.params?.(variables);

    return useQuery<TData, DefaultError, TData, string[]>({
      ...options,
      queryKey: config.queryKey(variables),
      queryFn: async () => {
        const response = await api.get<TData>(resolvedUrl, {
          // Axios omits keys whose value is undefined, keeping the query-string clean
          params: resolvedParams,
        });
        return response.data;
      },
      select: config.select,
      throwOnError: (error) => {
        if (config.onError) {
          if (typeof config.onError === 'function') {
            config.onError(error);
          } else {
            toast.error(config.onError.message, {
              description: config.onError.description,
            });
          }
        }
        return false; // never bubble to error boundary
      },
    });
  };
}

// ─── Escape-hatch: one-off queries ───────────────────────────────────────────

/**
 * Lightweight wrapper for one-off queries.
 * Prefer `createApiQuery` for queries used in multiple places.
 *
 * Accepts an optional `params` object for query-string parameters so that
 * ad-hoc listing calls stay readable without URL string interpolation.
 *
 *   const { data } = useApiQuery<Products>(
 *     ['products', page],
 *     '/products',
 *     { params: { page, limit: 20 } }
 *   );
 */
export function useApiQuery<TData>(
  key: string[],
  url: string,
  options?: Omit<
    UseQueryOptions<TData, DefaultError, TData, string[]>,
    'queryKey' | 'queryFn'
  > & {
    params?: Record<string, unknown>;
  }
) {
  const { params, ...queryOptions } = options ?? {};

  return useQuery<TData, DefaultError, TData, string[]>({
    ...queryOptions,
    queryKey: key,
    queryFn: async () => {
      const response = await api.get<TData>(url, { params });
      return response.data;
    },
  });
}