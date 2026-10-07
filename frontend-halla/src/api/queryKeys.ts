export const queryKeys = {
  auth: {
    user: () => ['auth', 'user'] as const,
    tokens: () => ['auth', 'tokens'] as const,
  },
  feed: {
    all: ['feed'] as const,
    list: (params: { cursor?: string; limit?: number; userId?: number }) => ['feed', 'list', params] as const,
    infinite: (params: { cursor?: string; limit?: number; userId?: number }) => ['feed', 'infinite', params] as const,
  },
  search: {
    all: ['search'] as const,
    list: (params: { q?: string; latitude?: number; longitude?: number; radius?: number; tags?: string; cursor?: string; limit?: number }) => ['search', 'list', params] as const,
  },
  objects: {
    all: ['objects'] as const,
    detail: (id: number) => ['objects', 'detail', id] as const,
  },
  saved: {
    all: ['saved'] as const,
    list: (params: { cursor?: string; limit?: number }) => ['saved', 'list', params] as const,
    check: (objectId: number) => ['saved', 'check', objectId] as const,
  },
  swaps: {
    all: ['swaps'] as const,
    my: (params: { cursor?: string; limit?: number }) => ['swaps', 'my', params] as const,
    detail: (id: number) => ['swaps', 'detail', id] as const,
  },
  companies: {
    all: ['companies'] as const,
    detail: (slug: string) => ['companies', 'detail', slug] as const,
    dashboard: () => ['companies', 'dashboard'] as const,
  },
  impact: {
    all: ['impact'] as const,
    user: () => ['impact', 'user'] as const,
    company: (id: number) => ['impact', 'company', id] as const,
    global: () => ['impact', 'global'] as const,
    leaderboard: (type: 'users' | 'companies', period: 'week' | 'month' | 'year', limit: number) => ['impact', 'leaderboard', type, period, limit] as const,
  },
  reports: {
    all: ['reports'] as const,
    object: (objectId: number, params: { cursor?: string; limit?: number }) => ['reports', 'object', objectId, params] as const,
    my: (params: { cursor?: string; limit?: number }) => ['reports', 'my', params] as const,
  },
} as const