import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { marketQueryOptions, solarQueryOptions } from "@/lib/queries";
import type { Position } from "@wattlyzer/api-client";
import {
  calculateSchedule,
  checkMarketDataSufficiency,
} from "@wattlyzer/core";
import {
  toSchedulingSettings,
  type SettingsData,
} from "@/lib/settings";

export function useGeolocation() {
  const [position, setPosition] = useState<Position | null>(null);
  // Only whether locating failed is surfaced; the copy is a translated
  // message, so the browser's reason is not kept.
  const [locationError, setLocationError] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (nextPosition) => {
        setPosition({
          latitude: nextPosition.coords.latitude,
          longitude: nextPosition.coords.longitude,
        });
      },
      () => setLocationError(true),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  }, []);

  return { position, locationError };
}

export function useScheduling(
  position: Position | null,
  consumerDuration: number,
  searchTimespan: number,
  now: Date,
  settings: SettingsData,
) {
  // Query gates key off the *mode*, not off settings.solarPanels: price-only
  // must never block on forecast.solar (12 requests/hour/IP free tier), even
  // for a roof that does have panels.
  const needsSolarData = settings.bestSlotMode !== "price-only";
  const needsMarketData = settings.bestSlotMode !== "solar-only";
  const canSchedule = settings.solarPanels || settings.dynamicTariff;
  const solarEnabled = canSchedule && needsSolarData && position !== null;
  const marketEnabled = canSchedule && needsMarketData;

  const solarQuery = useQuery({
    ...solarQueryOptions({
      latitude: position?.latitude ?? 0,
      longitude: position?.longitude ?? 0,
      angle: settings.angle,
      azimut: settings.azimut,
      kwh: settings.kwh,
    }),
    enabled: solarEnabled,
  });

  const marketQuery = useQuery({
    ...marketQueryOptions(),
    enabled: marketEnabled,
  });

  const solarData = needsSolarData ? (solarQuery.data ?? null) : null;
  const marketData = needsMarketData ? (marketQuery.data ?? null) : null;

  const { schedulingResult, topSlotsResult } = useMemo(
    () =>
      canSchedule
        ? calculateSchedule({
            solarData,
            marketData,
            settings: toSchedulingSettings(settings),
            consumerDuration,
            searchTimespan,
            now,
          })
        : { schedulingResult: null, topSlotsResult: null },
    [
      canSchedule,
      solarData,
      marketData,
      settings,
      consumerDuration,
      searchTimespan,
      now,
    ],
  );

  const marketDataSufficiency = checkMarketDataSufficiency(
    marketData,
    searchTimespan,
    now,
  );

  const isLoading =
    (solarEnabled && solarQuery.isPending) ||
    (marketEnabled && marketQuery.isPending);
  // Never surface a solar failure to a user with no panels — they do not use
  // that signal and the schedule no longer depends on it.
  const apiError =
    canSchedule
      ? ((needsSolarData ? solarQuery.error?.message : undefined) ??
        (needsMarketData ? marketQuery.error?.message : undefined) ??
        null)
      : null;

  return {
    solarData,
    marketData,
    schedulingResult,
    topSlotsResult,
    isLoading,
    apiError,
    marketDataSufficiency,
  };
}
