import assert from "node:assert/strict";
import test from "node:test";
import { distanceKm } from "../src/geo.js";

test("distanceKm returns zero for the same point", () => {
  assert.equal(distanceKm(34.7, 135.5, 34.7, 135.5), 0);
});

test("distanceKm calculates a nearby distance in kilometers", () => {
  const distance = distanceKm(34.5106, 135.5964, 34.5132, 135.5991);
  assert.ok(distance > 0.3 && distance < 0.5);
});
