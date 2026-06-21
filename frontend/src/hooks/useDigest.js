import { useMutation } from '@tanstack/react-query';
import { optIn, optOut } from '../api/digest';

/**
 * Mutation hook for opting in to daily digest emails.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDigestOptIn() {
  return useMutation({
    mutationFn: optIn,
  });
}

/**
 * Mutation hook for opting out of daily digest emails.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDigestOptOut() {
  return useMutation({
    mutationFn: optOut,
  });
}
