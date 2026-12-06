import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SensitiveDialog } from "@/features/console/sensitive";

describe("sensitive values in the Web console", () => {
  it("requires confirmation and clears the value when dismissed", async () => {
    const value = "fixture-private-credential";
    const obtain = vi.fn(async () => value);
    render(
      <SensitiveDialog
        title="APP_CONFIG"
        label="Revelar"
        description="Confirme para revelar."
        obtain={obtain}
      />,
    );
    expect(obtain).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Revelar" }));
    expect(obtain).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(await screen.findByText(value)).toBeVisible();
    expect(obtain).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByText(value)).toBeNull();
    expect(JSON.stringify(Object.entries(localStorage))).not.toContain(value);
    expect(JSON.stringify(Object.entries(sessionStorage))).not.toContain(value);
  });
});
