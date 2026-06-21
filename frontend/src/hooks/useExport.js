import { useMutation } from '@tanstack/react-query';
import { getExport } from '../api/export';

/**
 * Mutation hook for exporting dashboard data.
 * Handles blob download on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useExport() {
  return useMutation({
    mutationFn: getExport,
    onSuccess: async (response) => {
      try {
        const blob = await response.blob();
        const disposition = response.headers.get('content-disposition') || '';
        const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
        const filename = filenameMatch ? filenameMatch[1] : 'crest_export';

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (err) {
        throw new Error('Failed to download export file');
      }
    },
  });
}
