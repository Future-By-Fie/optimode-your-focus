import { describe, expect, it } from "vitest";
import { deliveryFor, initialState } from "./optimode";

const s = initialState();
const social = s.notices.find((n) => n.category === "Social")!;
const mum = s.notices.find((n) => n.sender === "Mum")!;

describe("delivery policy", () => {
  it("Open allows everything now", () => {
    expect(deliveryFor({ ...s, mode: "open" }, social)).toBe("now");
  });
  it("Focus only lets priority contacts through", () => {
    expect(deliveryFor({ ...s, mode: "focus" }, social)).toBe("scheduled");
    expect(deliveryFor({ ...s, mode: "focus" }, mum)).toBe("now");
  });
  it("Balanced follows category rules", () => {
    expect(deliveryFor({ ...s, mode: "balanced", rules: { ...s.rules, Social: "muted" } }, social)).toBe("muted");
  });
});
