import { describe, expect, it } from "vitest";
import { calculateCredit, formatCurrency, parsePriceNumber } from "@/lib/credit";

describe("credit calculator & price helpers", () => {
  it("calculates 0% interest installment accurately", () => {
    const res = calculateCredit({
      carPrice: 200_000_000,
      downPaymentPercent: 25,
      loanTermMonths: 12,
      annualInterestRate: 0,
    });
    expect(res.downPaymentAmount).toBe(50_000_000);
    expect(res.loanAmount).toBe(150_000_000);
    expect(res.monthlyPayment).toBe(12_500_000);
    expect(res.totalInterest).toBe(0);
    expect(res.totalPayment).toBe(200_000_000);
  });

  it("calculates standard annuity loan with interest", () => {
    const res = calculateCredit({
      carPrice: 200_000_000,
      downPaymentPercent: 20,
      loanTermMonths: 36,
      annualInterestRate: 24,
    });
    expect(res.loanAmount).toBe(160_000_000);
    expect(res.monthlyPayment).toBeGreaterThan(6_000_000);
    expect(res.totalInterest).toBeGreaterThan(0);
    expect(res.totalPayment).toBe(res.downPaymentAmount + res.monthlyPayment * 36);
  });

  it("parses Chevrolet price strings cleanly", () => {
    expect(parsePriceNumber("198 451 360 so‘mdan")).toBe(198451360);
    expect(parsePriceNumber("220 951 360 so‘m 198 451 360 so‘m")).toBe(220951360);
    expect(parsePriceNumber("")).toBe(0);
    expect(parsePriceNumber(null)).toBe(0);
  });

  it("formats currency with spaces", () => {
    expect(formatCurrency(198451360, "so'm")).toBe("198 451 360 so'm");
  });
});
