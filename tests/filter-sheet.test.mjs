import assert from "node:assert/strict";
import test from "node:test";
import { resolveSheetDragEnd, resolveSheetWheel } from "../src/lib/sheet-gesture.ts";

test("geser ke atas pada detent medium memperluas ke layar penuh", () => {
  assert.equal(resolveSheetDragEnd("medium", -80, -0.2), "large");
  assert.equal(resolveSheetDragEnd("medium", -20, -0.5), "large");
});

test("geser ke bawah pada detent medium menutup sheet", () => {
  assert.equal(resolveSheetDragEnd("medium", 95, 0.2), "close");
  assert.equal(resolveSheetDragEnd("medium", 30, 0.5), "close");
});

test("geser ke bawah pada detent large turun ke medium atau menutup jika jauh", () => {
  assert.equal(resolveSheetDragEnd("large", 90, 0.2), "medium");
  assert.equal(resolveSheetDragEnd("large", 220, 0.3), "close");
  assert.equal(resolveSheetDragEnd("large", 140, 1.4), "close");
});

test("gulir roda dan trackpad berpindah antar detent dan menutup", () => {
  assert.equal(resolveSheetWheel("medium", 40), "large");
  assert.equal(resolveSheetWheel("large", -40), "medium");
  assert.equal(resolveSheetWheel("medium", -40), "close");
  assert.equal(resolveSheetWheel("large", 40), null);
});
