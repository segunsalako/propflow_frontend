// useInfiniteScroll Hook
// src/hooks/useInfiniteScroll.ts

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseInfiniteScrollOptions<T> {
  fetchFn: (page: number) => Promise<{ data: T[]; hasMore: boolean }>;
  initialPage?: number;
  threshold?: number;
  enabled?: boolean;
}

interface UseInfiniteScrollResult<T> {
  items: T[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: Error | null;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  reset: () => void;
  sentinelRef: (node: Element | null) => void;
}

export function useInfiniteScroll<T>(
  options: UseInfiniteScrollOptions<T>
): UseInfiniteScrollResult<T> {
  const {
    fetchFn,
    initialPage = 1,
    threshold = 0.5,
    enabled = true
  } = options;

  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<Element | null>(null);
  const isFetchingRef = useRef(false);

  // Initial fetch
  const fetchInitial = useCallback(async () => {
    if (!enabled) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchFn(initialPage);
      setItems(result.data);
      setHasMore(result.hasMore);
      setPage(initialPage + 1);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [fetchFn, initialPage, enabled]);

  // Load more items
  const loadMore = useCallback(async () => {
    if (!enabled || !hasMore || isFetchingRef.current) return;

    isFetchingRef.current = true;
    setIsLoadingMore(true);
    setError(null);

    try {
      const result = await fetchFn(page);
      setItems(prev => [...prev, ...result.data]);
      setHasMore(result.hasMore);
      setPage(prev => prev + 1);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoadingMore(false);
      isFetchingRef.current = false;
    }
  }, [fetchFn, page, hasMore, enabled]);

  // Refresh (reset and fetch initial)
  const refresh = useCallback(async () => {
    setPage(initialPage);
    setHasMore(true);
    setItems([]);
    await fetchInitial();
  }, [initialPage, fetchInitial]);

  // Reset state
  const reset = useCallback(() => {
    setItems([]);
    setPage(initialPage);
    setHasMore(true);
    setIsLoading(true);
    setIsLoadingMore(false);
    setError(null);
    isFetchingRef.current = false;
  }, [initialPage]);

  // Sentinel ref callback for IntersectionObserver
  const setSentinelRef = useCallback((node: Element | null) => {
    // Disconnect previous observer
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    sentinelRef.current = node;

    if (node && enabled) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (entry.isIntersecting && hasMore && !isFetchingRef.current) {
            loadMore();
          }
        },
        { threshold }
      );

      observerRef.current.observe(node);
    }
  }, [enabled, hasMore, loadMore, threshold]);

  // Initial fetch on mount
  useEffect(() => {
    fetchInitial();

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return {
    items,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
    reset,
    sentinelRef: setSentinelRef
  };
}

// Virtual infinite scroll for large lists
interface UseVirtualInfiniteScrollOptions<T> extends UseInfiniteScrollOptions<T> {
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

export function useVirtualInfiniteScroll<T>(
  options: UseVirtualInfiniteScrollOptions<T>
) {
  const {
    itemHeight,
    containerHeight,
    overscan = 3,
    ...infiniteOptions
  } = options;

  const infiniteScroll = useInfiniteScroll(infiniteOptions);
  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = infiniteScroll.items.length * itemHeight;
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    infiniteScroll.items.length - 1,
    startIndex + visibleCount + overscan * 2
  );

  const visibleItems = infiniteScroll.items.slice(startIndex, endIndex + 1).map((item, index) => ({
    item,
    index: startIndex + index,
    style: {
      position: 'absolute' as const,
      top: (startIndex + index) * itemHeight,
      height: itemHeight,
      width: '100%'
    }
  }));

  const handleScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return {
    ...infiniteScroll,
    visibleItems,
    totalHeight,
    handleScroll,
    startIndex,
    endIndex
  };
}

export default useInfiniteScroll;
