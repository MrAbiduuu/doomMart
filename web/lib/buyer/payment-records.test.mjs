import assert from "node:assert/strict";
import test from "node:test";

import { buyerPaymentFilter, classifyPaymentStatus } from "./payment-records.ts";

test("classifyPaymentStatus maps Stripe labels to buckets", () => {
  assert.equal(classifyPaymentStatus("paid"), "paid");
  assert.equal(classifyPaymentStatus("succeeded"), "paid");
  assert.equal(classifyPaymentStatus("complete"), "paid");
  assert.equal(classifyPaymentStatus("pending"), "pending");
  assert.equal(classifyPaymentStatus("failed"), "failed");
  assert.equal(classifyPaymentStatus("cancelled"), "failed");
  assert.equal(classifyPaymentStatus("refunded"), "refunded");
  assert.equal(classifyPaymentStatus(""), "unknown");
});

test("classifyPaymentStatus checks pending before paid", () => {
  // "unpaid" and "incomplete" contain the words paid/complete but are pending.
  assert.equal(classifyPaymentStatus("unpaid"), "pending");
  assert.equal(classifyPaymentStatus("incomplete"), "pending");
});

test("buyerPaymentFilter matches id and email fields", () => {
  const filter = buyerPaymentFilter({ id: "buyer_1", email: "buyer@example.com" }) ;
  const clauses = filter.$or;
  assert.ok(Array.isArray(clauses));
  assert.ok(clauses.some((clause) => clause.buyerId === "buyer_1"));
  assert.ok(clauses.some((clause) => clause.buyerEmail === "buyer@example.com"));
});

test("buyerPaymentFilter never matches everything without an identity", () => {
  assert.deepEqual(buyerPaymentFilter({ id: "", email: null }), { _id: null });
});
