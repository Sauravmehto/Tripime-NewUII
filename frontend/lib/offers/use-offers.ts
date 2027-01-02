"use client";

import { useCallback, useEffect, useState } from "react";
import { listOffers, type OfferItem } from "@/lib/offers/offers";

/**
 * Loads live offers. `offers` is null while loading; `retry` re-fetches after a failure.
 * Ended offers are fetched only with `includeExpired` and kept apart in `expired`.
 */
export function useOffers(failureMessage: string, includeExpired = false) {
  const [offers, setOffers] = useState<OfferItem[] | null>(null);
  const [expired, setExpired] = useState<OfferItem[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    listOffers(includeExpired)
      .then((items) => {
        if (!active) return;
        setOffers(items.filter((item) => !item.expired));
        setExpired(items.filter((item) => item.expired));
      })
      .catch(() => {
        if (active) setError(failureMessage);
      });
    return () => {
      active = false;
    };
  }, [attempt, failureMessage, includeExpired]);

  const retry = useCallback(() => {
    setError("");
    setOffers(null);
    setExpired([]);
    setAttempt((value) => value + 1);
  }, []);

  return { offers, expired, error, retry };
}
