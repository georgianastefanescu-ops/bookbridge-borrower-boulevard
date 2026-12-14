import { describe, expect, it } from "vitest";
import { loanStatus } from "@/lib/loan-status";

describe("Starea împrumutului", () => {
  it("arată o carte returnată indiferent de termen", () => {
    expect(loanStatus("2026-12-12", "2026-12-10", "2026-12-14")).toBe("Returnată");
  });
  it("arată întârzierea după termen", () => {
    expect(loanStatus(null, "2026-12-13", "2026-12-14")).toBe("Întârziată");
  });
  it("păstrează activ împrumutul în ziua termenului", () => {
    expect(loanStatus(null, "2026-12-14", "2026-12-14")).toBe("Activă");
  });
});