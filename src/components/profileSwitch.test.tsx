import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import AnalyzerView from "./AnalyzerView";
import ProfileSelector from "./ProfileSelector";
import { usePreferences, DEFAULT_FILTERS } from "@/store/usePreferences";
import { useProfiles } from "@/store/useProfiles";

const INCI = "Aqua, Glycerin, Retinol, Cera Alba, Coconut Oil";

const choose = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("switching the profile after the analysis", () => {
  beforeEach(() => {
    window.HTMLElement.prototype.scrollIntoView = () => {};
    useProfiles.setState({ activeProfileId: "custom" });
    usePreferences.setState({ filters: DEFAULT_FILTERS, customAllergens: [] });
    render(
      <>
        <ProfileSelector />
        <AnalyzerView initialText={INCI} />
      </>
    );
  });

  it("replaces the previous profile's result", () => {
    choose("Raskaus");
    expect(screen.getByText(/^Raskauden aikana vältettävää/)).toBeInTheDocument();

    choose("Vegaani");
    expect(screen.getByText(/^Eläinperäistä: Beeswax/)).toBeInTheDocument();
    expect(screen.queryByText(/^Raskauden aikana vältettävää/)).toBeNull();

    choose("Akne");
    expect(screen.getByText(/^Voi tukkia ihohuokosia/)).toBeInTheDocument();
    expect(screen.queryByText(/^Eläinperäistä: Beeswax/)).toBeNull();
  });

  it("keeps the user's own settings while another profile is used", () => {
    choose("Omat asetukset");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("switch", { name: "Silikoni" }));
    choose("Sulje");
    choose("Vegaani");
    choose("Omat asetukset");
    expect(
      within(screen.getByRole("dialog")).getByRole("switch", { name: "Silikoni" })
    ).toHaveAttribute("aria-checked", "true");
  });
});
