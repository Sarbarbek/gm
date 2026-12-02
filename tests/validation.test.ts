import { describe, expect, it } from "vitest";
import { createLeadSchema, loginSchema, carMutationSchema } from "@/lib/validation";

describe("zod validation schemas", () => {
  it("validates valid lead submission", () => {
    const res = createLeadSchema.safeParse({
      type: "TEST_DRIVE",
      fullName: "Alisher Valiyev",
      phone: "+998 90 123 45 67",
      region: "Toshkent shahri",
      carName: "Chevrolet Tracker",
    });
    expect(res.success).toBe(true);
  });

  it("rejects invalid phone or short name", () => {
    const res = createLeadSchema.safeParse({
      type: "CREDIT",
      fullName: "A",
      phone: "abc",
      region: "Toshkent shahri",
    });
    expect(res.success).toBe(false);
  });

  it("validates login schema", () => {
    expect(loginSchema.safeParse({ email: "admin@chevrolet.uz", password: "Password123" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "bad", password: "123" }).success).toBe(false);
  });

  it("validates car slug format", () => {
    expect(
      carMutationSchema.safeParse({
        slug: "chevrolet-monza",
        name: "Chevrolet Monza",
        category: "CARS_SEDAN",
        startingPrice: 180000000,
      }).success
    ).toBe(true);

    expect(
      carMutationSchema.safeParse({
        slug: "Bad Slug!",
        name: "Bad",
        category: "SUV",
        startingPrice: 0,
      }).success
    ).toBe(false);
  });
});
