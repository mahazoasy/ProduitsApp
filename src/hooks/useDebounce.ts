import { useEffect, useState } from 'react';

/**
 * Hook qui retourne une valeur après un délai sans changement.
 * Utile pour la recherche (évite trop d'appels API).
 * @param value La valeur à délayer (ex: texte de recherche)
 * @param delay Délai en millisecondes (500ms ici)
 * @returns La valeur après le délai
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}