export interface CreditCalculationInput {
  carPrice: number;
  downPaymentPercent: number;
  loanTermMonths: number;
  annualInterestRate: number;
}

export interface CreditCalculationResult {
  carPrice: number;
  downPaymentAmount: number;
  loanAmount: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

export function calculateCredit(input: CreditCalculationInput): CreditCalculationResult {
  const carPrice = Math.max(0, Number.isFinite(input.carPrice) ? input.carPrice : 0);
  const downPct = Math.min(90, Math.max(0, Number.isFinite(input.downPaymentPercent) ? input.downPaymentPercent : 0));
  const months = Math.max(1, Math.round(Number.isFinite(input.loanTermMonths) ? input.loanTermMonths : 12));
  const annualRate = Math.max(0, Number.isFinite(input.annualInterestRate) ? input.annualInterestRate : 0);

  const downPaymentAmount = Math.round((carPrice * downPct) / 100);
  const loanAmount = Math.max(0, carPrice - downPaymentAmount);

  if (loanAmount === 0) {
    return {
      carPrice,
      downPaymentAmount,
      loanAmount: 0,
      monthlyPayment: 0,
      totalPayment: downPaymentAmount,
      totalInterest: 0,
    };
  }

  let monthlyPayment = 0;
  if (annualRate === 0) {
    monthlyPayment = Math.round(loanAmount / months);
  } else {
    const monthlyRate = annualRate / 100 / 12;
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyPayment = Math.round((loanAmount * monthlyRate * factor) / (factor - 1));
  }

  const totalLoanRepayment = monthlyPayment * months;
  const totalPayment = downPaymentAmount + totalLoanRepayment;
  const totalInterest = Math.max(0, totalLoanRepayment - loanAmount);

  return {
    carPrice,
    downPaymentAmount,
    loanAmount,
    monthlyPayment,
    totalPayment,
    totalInterest,
  };
}

export function parsePriceNumber(priceText: string | number | bigint | null | undefined): number {
  if (typeof priceText === "number") return Number.isFinite(priceText) ? priceText : 0;
  if (typeof priceText === "bigint") return Number(priceText);
  if (!priceText) return 0;
  const match = String(priceText).match(/\d[\d\s\u00a0]*/);
  if (!match) return 0;
  const digits = match[0].replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

export function formatCurrency(amount: number, currencyLabel: string): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${formatted} ${currencyLabel}`;
}
