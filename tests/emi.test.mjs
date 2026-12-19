import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateEmi } from "../src/lib/emi.ts";

test("zero-interest loan splits principal evenly", () => {
  const r = calculateEmi({ principal: 120000, annualRatePercent: 0, tenureMonths: 12 });
  assert.equal(r.monthly_emi, 10000);
  assert.equal(r.total_interest, 0);
  assert.equal(r.total_payable, 120000);
  assert.equal(r.moratorium_interest, 0);
});

test("standard EMI matches the amortisation formula", () => {
  // 100,000 at 12% p.a. over 12 months -> EMI 8,884.88
  const r = calculateEmi({ principal: 100000, annualRatePercent: 12, tenureMonths: 12 });
  assert.equal(r.monthly_emi, 8884.88);
  assert.ok(Math.abs(r.total_payable - r.monthly_emi * 12) < 0.1);
  assert.ok(r.total_interest > 0);
});

test("moratorium interest accrues on principal during the break", () => {
  const r = calculateEmi({
    principal: 100000,
    annualRatePercent: 12,
    tenureMonths: 12,
    moratoriumMonths: 6,
  });
  // 100,000 * 1% monthly * 6 months
  assert.equal(r.moratorium_interest, 6000);
});

test("inputs are clamped to safe values", () => {
  const r = calculateEmi({ principal: -5000, annualRatePercent: -3, tenureMonths: 0 });
  assert.equal(r.monthly_emi, 0);
  assert.equal(r.total_payable, 0);
});
