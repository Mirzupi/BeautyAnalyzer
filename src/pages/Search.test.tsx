import { beforeEach, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import Search from "./Search";
import { usePreferences, DEFAULT_FILTERS } from "@/store/usePreferences";
import { useProfiles } from "@/store/useProfiles";

vi.mock("idb-keyval", () => ({ get: async () => undefined, set: async () => {} }));
vi.mock("@/utils/obfApi", () => ({
  getByBarcode: async () => null,
  searchProducts: async () => [
    { code: "1", product_name: "Retinaaliseerumi", ingredients_text: "Aqua, Retinal, Glycerin" },
    { code: "2", product_name: "Perusvoide", ingredients_text: "Aqua, Glycerin, Phenoxyethanol" },
    { code: "3", product_name: "Niasiiniseerumi", ingredients_text: "Aqua, Niacinamide" },
  ],
}));

beforeEach(async () => {
  useProfiles.setState({ activeProfileId: "custom" });
  usePreferences.setState({ filters: DEFAULT_FILTERS, customAllergens: [] });
  render(<Search />);
  fireEvent.change(screen.getByPlaceholderText(/hajusteeton/), { target: { value: "seerumi" } });
  fireEvent.click(screen.getByRole("button", { name: "Hae" }));
  await screen.findByText("Retinaaliseerumi");
});

it("follows the profile and tells what is left out", () => {
  act(() => useProfiles.getState().setActiveProfile("pregnancy"));
  expect(screen.queryByText("Retinaaliseerumi")).toBeNull();
  expect(screen.getByText("Perusvoide")).toBeInTheDocument();
  expect(screen.getByText("raskausriskiaineita")).toBeInTheDocument();

  act(() => useProfiles.getState().setActiveProfile("acne"));
  expect(screen.getByText("Retinaaliseerumi")).toBeInTheDocument();
  expect(screen.getByText("Perusvoide")).toBeInTheDocument();
});

it("leaves out the user's own allergens", () => {
  act(() => usePreferences.getState().addCustomAllergen("niasiiniamidi"));
  expect(screen.queryByText("Niasiiniseerumi")).toBeNull();
  expect(screen.getByText("omia allergeenejasi")).toBeInTheDocument();
});
