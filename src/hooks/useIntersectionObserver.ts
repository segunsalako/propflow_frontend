// Intersection Observer Hook
// src/hooks/useIntersectionObserver.ts

import { useState, useEffect, useRef, useCallback } from 'react';

interface UseIntersectionObserverOptions {
  threshold?: number | number[];
  root?: Element | null;
  rootMargin?: string;
  freezeOnceVisible?: boolean;
  onChange?: (entry: IntersectionObserverEntry) => void;
}

interface UseIntersectionObserverReturn {
  ref: (node: Element | null) => void;
  isIntersecting: boolean;
  entry: IntersectionObserverEntry | null;
}

/**
 * Hook that uses IntersectionObserver to detect when an element is visible
 */
export function useIntersectionObserver(
  options: UseIntersectionObserverOptions = {}
): UseIntersectionObserverReturn {
  const {
    threshold = 0,
    root = null,
    rootMargin = '0px',
    freezeOnceVisible = false,
    onChange
  } = options;

  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);
  const [node, setNode] = useState<Element | null>(null);
  const frozen = useRef(false);

  const isIntersecting = entry?.isIntersecting ?? false;

  // Callback ref to set the observed node
  const ref = useCallback((node: Element | null) => {
    setNode(node);
  }, []);

  useEffect(() => {
    // Don't observe if frozen
    if (frozen.current) return;

    // Check for IntersectionObserver support
    if (!('IntersectionObserver' in window)) {
      console.warn('IntersectionObserver not supported');
      return;
    }

    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setEntry(entry);
        onChange?.(entry);

        // Freeze if configured and now visible
        if (freezeOnceVisible && entry.isIntersecting) {
          frozen.current = true;
          observer.disconnect();
        }
      },
      { threshold, root, rootMargin }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [node, threshold, root, rootMargin, freezeOnceVisible, onChange]);

  return { ref, isIntersecting, entry };
}

/**
 * Hook for lazy loading content when it becomes visible
 */
export function useLazyLoad(
  options: Omit<UseIntersectionObserverOptions, 'freezeOnceVisible'> = {}
): UseIntersectionObserverReturn & { hasLoaded: boolean } {
  const result = useIntersectionObserver({
    ...options,
    freezeOnceVisible: true
  });

  return {
    ...result,
    hasLoaded: result.isIntersecting
  };
}

/**
 * Hook for infinite scroll pagination
 */
export function useInfiniteScroll(
  onLoadMore: () => void,
  options: {
    threshold?: number;
    rootMargin?: string;
    enabled?: boolean;
    hasMore?: boolean;
    isLoading?: boolean;
  } = {}
): { ref: (node: Element | null) => void } {
  const {
    threshold = 0.1,
    rootMargin = '100px',
    enabled = true,
    hasMore = true,
    isLoading = false
  } = options;

  const { ref, isIntersecting } = useIntersectionObserver({
    threshold,
    rootMargin
  });

  useEffect(() => {
    if (isIntersecting && enabled && hasMore && !isLoading) {
      onLoadMore();
    }
  }, [isIntersecting, enabled, hasMore, isLoading, onLoadMore]);

  return { ref };
}

/**
 * Hook for tracking element visibility percentage
 */
export function useVisibilityRatio(
  thresholds: number[] = [0, 0.25, 0.5, 0.75, 1]
): {
  ref: (node: Element | null) => void;
  visibilityRatio: number;
} {
  const [visibilityRatio, setVisibilityRatio] = useState(0);

  const { ref } = useIntersectionObserver({
    threshold: thresholds,
    onChange: (entry) => {
      setVisibilityRatio(entry.intersectionRatio);
    }
  });

  return { ref, visibilityRatio };
}

/**
 * Hook for tracking if element is in viewport with buffer
 */
export function useIsInViewport(
  options: {
    margin?: number;
    once?: boolean;
  } = {}
): UseIntersectionObserverReturn {
  const { margin = 0, once = false } = options;

  return useIntersectionObserver({
    rootMargin: `${margin}px`,
    freezeOnceVisible: once
  });
}

/**
 * Hook for animating elements when they come into view
 */
export function useAnimateOnScroll(
  options: {
    threshold?: number;
    rootMargin?: string;
    once?: boolean;
  } = {}
): {
  ref: (node: Element | null) => void;
  shouldAnimate: boolean;
} {
  const { threshold = 0.1, rootMargin = '0px', once = true } = options;

  const { ref, isIntersecting } = useIntersectionObserver({
    threshold,
    rootMargin,
    freezeOnceVisible: once
  });

  return {
    ref,
    shouldAnimate: isIntersecting
  };
}

/**
 * Hook for tracking multiple elements
 */
export function useIntersectionObserverMultiple(
  options: UseIntersectionObserverOptions = {}
): {
  observe: (id: string, element: Element | null) => void;
  unobserve: (id: string) => void;
  entries: Map<string, IntersectionObserverEntry>;
  isIntersecting: (id: string) => boolean;
} {
  const [entries, setEntries] = useState<Map<string, IntersectionObserverEntry>>(new Map());
  const elementsRef = useRef<Map<string, Element>>(new Map());
  const observerRef = useRef<IntersectionObserver | null>(null);

  const {
    threshold = 0,
    root = null,
    rootMargin = '0px',
    onChange
  } = options;

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    observerRef.current = new IntersectionObserver(
      (observerEntries) => {
        setEntries(prev => {
          const next = new Map(prev);
          observerEntries.forEach(entry => {
            // Find the id for this element
            for (const [id, element] of elementsRef.current) {
              if (element === entry.target) {
                next.set(id, entry);
                onChange?.(entry);
                break;
              }
            }
          });
          return next;
        });
      },
      { threshold, root, rootMargin }
    );

    // Observe existing elements
    elementsRef.current.forEach(element => {
      observerRef.current?.observe(element);
    });

    return () => {
      observerRef.current?.disconnect();
    };
  }, [threshold, root, rootMargin, onChange]);

  const observe = useCallback((id: string, element: Element | null) => {
    if (!element) {
      const existing = elementsRef.current.get(id);
      if (existing) {
        observerRef.current?.unobserve(existing);
        elementsRef.current.delete(id);
      }
      return;
    }

    elementsRef.current.set(id, element);
    observerRef.current?.observe(element);
  }, []);

  const unobserve = useCallback((id: string) => {
    const element = elementsRef.current.get(id);
    if (element) {
      observerRef.current?.unobserve(element);
      elementsRef.current.delete(id);
    }
  }, []);

  const isIntersecting = useCallback((id: string) => {
    return entries.get(id)?.isIntersecting ?? false;
  }, [entries]);

  return {
    observe,
    unobserve,
    entries,
    isIntersecting
  };
}

export default useIntersectionObserver;
