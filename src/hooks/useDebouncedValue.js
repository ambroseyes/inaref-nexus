import { useEffect, useState } from "react";

/** Retarde la propagation d'une valeur (recherche) pour ne pas interroger le serveur à chaque frappe. */
export function useDebouncedValue(value, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}
