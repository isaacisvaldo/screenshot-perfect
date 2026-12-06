import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PortalPreview } from "@/features/public/portal-preview";

describe("public environment preview", () => {
  it("switches sample metadata and keeps every value masked", () => {
    render(<PortalPreview />);

    const dev = screen.getByRole("button", { name: "DEV" });
    const staging = screen.getByRole("button", { name: "STAGING" });
    expect(dev).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("LOG_LEVEL")).toBeVisible();

    fireEvent.click(staging);
    expect(dev).toHaveAttribute("aria-pressed", "false");
    expect(staging).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("LOG_LEVEL")).not.toBeInTheDocument();
    const variables = within(screen.getByRole("list", { name: "Variáveis em STAGING" }));
    expect(variables.getByText("JWT_SIGNING_KEY")).toBeVisible();
    expect(variables.getAllByText("Oculto")).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent("STAGING seleccionado");
  });
});
