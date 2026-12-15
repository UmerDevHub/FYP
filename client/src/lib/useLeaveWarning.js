import { useEffect } from 'react';

export function useLeaveWarning(hasUnsavedAnswers) {
  useEffect(() => {
    if (!hasUnsavedAnswers) return undefined;

    function askFirst(event) {
      event.preventDefault();
    }
    window.addEventListener('beforeunload', askFirst);
    return () => window.removeEventListener('beforeunload', askFirst);
  }, [hasUnsavedAnswers]);
}
