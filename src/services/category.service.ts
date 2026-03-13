import { api } from '@/lib/axios';
import type { Category } from '@/types/api';

const CATEGORIES_BASE = '/api/categories';

/** Normalize raw item to Category (id, name required for UI). */
function normalizeCategory(raw: unknown): Category {
  const r = raw as Record<string, unknown>;
  return {
    id: r.id != null ? String(r.id) : '',
    name: r.name != null ? String(r.name) : '',
    description: r.description as string | undefined,
    createdAt: r.createdAt as string | undefined,
    updatedAt: r.updatedAt as string | undefined,
  };
}

/**
 * Fetch list of categories for filters. GET /api/categories
 * Handles triple nesting: data.data.categories, and other shapes.
 */
export async function getCategories(): Promise<Category[]> {
  const { data } = await api.get<unknown>(CATEGORIES_BASE);

  if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'test') {
    console.log('Categories API Raw:', data);
  }

  if (!data || typeof data !== 'object') return [];

  const d = data as Record<string, unknown>;

  if (d?.data && typeof d.data === 'object') {
    const inner = d.data as Record<string, unknown>;
    if (inner?.categories && Array.isArray(inner.categories)) {
      return inner.categories.map(normalizeCategory);
    }
    if (Array.isArray(inner.data)) {
      return inner.data.map(normalizeCategory);
    }
  }

  if (Array.isArray(d.data)) return d.data.map(normalizeCategory);
  if (Array.isArray(d.categories)) return d.categories.map(normalizeCategory);
  if (Array.isArray(data)) return (data as unknown[]).map(normalizeCategory);

  return [];
}
