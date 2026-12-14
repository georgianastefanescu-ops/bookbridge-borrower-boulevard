import { expect, it } from "vitest";
import { loanSchema } from "@/lib/loan-schema";

it("respinge returnarea înainte de împrumut", () => {
  expect(loanSchema.safeParse({ book_id: "3288dd3d-ba07-49c3-a913-8fe4cb0f571d", borrowed_at: "2026-12-14", due_date: "2026-12-13" }).success).toBe(false);
});

it("permite returnarea în ziua împrumutului", () => {
  expect(loanSchema.safeParse({ book_id: "3288dd3d-ba07-49c3-a913-8fe4cb0f571d", borrowed_at: "2026-12-14", due_date: "2026-12-14" }).success).toBe(true);
});