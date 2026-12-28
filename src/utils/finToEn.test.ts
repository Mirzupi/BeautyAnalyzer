import { describe, it, expect } from "vitest";
import { translateFinnishToEnglish } from "./finToEn";

describe("translateFinnishToEnglish", () => {
  it("translates a single Finnish category word", () => {
    expect(translateFinnishToEnglish("hoitoaine")).toBe("conditioner");
    expect(translateFinnishToEnglish("kasvovoide")).toBe("face cream");
    expect(translateFinnishToEnglish("seerumi")).toBe("serum");
  });

  it("preserves unknown words like brand names", () => {
    expect(translateFinnishToEnglish("ACO hoitoaine")).toBe("aco conditioner");
    expect(translateFinnishToEnglish("Sebamed kasvovoide")).toBe(
      "sebamed face cream"
    );
  });

  it("translates multiple terms in a single query", () => {
    expect(
      translateFinnishToEnglish("kosteuttava kasvovoide iholle")
    ).toBe("moisturizing face cream skin");
    expect(
      translateFinnishToEnglish("kosteuttava kasvovoide")
    ).toBe("moisturizing face cream");
  });

  it("matches case-insensitively", () => {
    expect(translateFinnishToEnglish("Seerumi")).toBe("serum");
    expect(translateFinnishToEnglish("KASVOVESI")).toBe("toner");
  });

  it("preserves English words as-is", () => {
    expect(translateFinnishToEnglish("conditioner")).toBe("conditioner");
    expect(translateFinnishToEnglish("hair conditioner")).toBe(
      "hair conditioner"
    );
  });

  it("returns empty string for empty input", () => {
    expect(translateFinnishToEnglish("")).toBe("");
  });

  it("does not substring-match inside other words", () => {
    // "iho" should not match inside "ihotyyppi" if "ihotyyppi" appears first
    // (longer keys are tried first). Verify the longer mapping wins.
    expect(translateFinnishToEnglish("ihotyyppi")).toBe("skin type");
  });

  it("collapses extra whitespace", () => {
    expect(translateFinnishToEnglish("  hoitoaine    hiuksille ")).toBe(
      "conditioner hair"
    );
  });
});
