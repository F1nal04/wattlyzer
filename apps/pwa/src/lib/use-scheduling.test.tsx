import { expect, it } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { useSettings } from "./settings";
import { useScheduling } from "./use-scheduling";

it("loads prices with an empty cache and shows the cheapest hour without location", () => {
  const client = new QueryClient();
  const now = new Date("2025-01-15T10:00:00Z");
  function Recommendation() {
    const { settings } = useSettings();
    const { schedulingResult, isLoading } = useScheduling(null, 1, 2, now, {
      ...settings, solarPanels: false, dynamicTariff: true, bestSlotMode: "price-only",
    });
    return isLoading ? "Loading" : schedulingResult?.bestTime.toISOString();
  }
  const render = () => renderToStaticMarkup(
    <QueryClientProvider client={client}><Recommendation /></QueryClientProvider>,
  );
  expect(render()).toBe("Loading");
  const hour = 3600000;
  client.setQueryData(["market"], {
    data: [50, 20].map((marketprice, i) => ({
      start_timestamp: now.getTime() + i * hour,
      end_timestamp: now.getTime() + (i + 1) * hour,
      marketprice,
    })),
  });
  expect(render()).toBe("2025-01-15T11:00:00.000Z");
});
