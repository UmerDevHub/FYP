import { useEffect } from 'react';

// The browser asks before it closes or reloads a page that has unsaved answers.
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
