import {
  REST_COUNTRIES_BASE,
  POPULATION_THRESHOLD,
} from "../config/constants.js";
import { fetchJsonWithRetry } from "../utils/fetchWithRetry.js";
import { parseRegions } from "../utils/parseRegions.js";
import { groupByCurrency } from "../utils/groupByCurrency.js";
import NodeCache from "node-cache";

const cache = new NodeCache({stdTTL:600,checkperiod:120});


function dedupeCountriesByCca3(countryArrays) {
  const byCode = new Map();
  for (const cont of countryArrays) {
    for (const c of cont) {
      if (!c?.cca3) continue;
      if (!byCode.has(c.cca3)) {
        byCode.set(c.cca3, c);
      }
    }
  }
  return Array.from(byCode.values());
}

export async function fetchRegionInsights(regionQuery) {
  const regions = parseRegions(regionQuery);

  const cacheKey = `region:${regions.sort().join(",")}`;
  const cachedData = cache.get(cacheKey);
  if(cachedData){
    console.log("Cache hit for key:",cacheKey);
    return cachedData;
  }
  const regionCalls = regions.map(async (region) => {
    const url = `${REST_COUNTRIES_BASE}/region/${encodeURIComponent(region)}`;
    const data = await fetchJsonWithRetry(url);
    if (!Array.isArray(data)) {
      console.error(`Unexpected response for region ${region}`);
    }
    return data;
  });

  const regionResults = await Promise.all(regionCalls);

  const combined = dedupeCountriesByCca3(regionResults);
  const filtered = combined.filter(
    (c) =>
      typeof c?.population === "number" && c.population >= POPULATION_THRESHOLD
  );

  const currencyGroups = groupByCurrency(filtered);

  const topThree = [...filtered]
    .sort((a, b) => b.population - a.population)
    .slice(0, 3);

  const topCountriesDetails = (
    await Promise.all(
      topThree.map(async (country) => {
        const url = `${REST_COUNTRIES_BASE}/alpha/${encodeURIComponent(
          country.cca3
        )}`;

        try {
          const data = await fetchJsonWithRetry(url);
          const obj = Array.isArray(data) ? data[0] : data;
          return {
            name: obj?.name?.common ?? country?.name?.common ?? "Unknown",
            population: obj?.population ?? country?.population ?? null,
            borders: Array.isArray(obj?.borders) ? obj.borders : [],
          };
        } catch (err) {
          console.error(
            `Failed to fetch details for country ${country?.cca3}: ${err.message}`
          );
          return null;
        }
      })
    )
  ).filter(Boolean);
  const response = {
    regions,
    totalCountriesConsidered: filtered.length,
    currencyGroups,
    topCountriesDetails,
  };

  cache.set(cacheKey,response);
  return response;
}
