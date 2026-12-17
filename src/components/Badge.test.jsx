// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import Badge from "./Badge";

describe("Badge component", () => {
  it("displays Active status", () => {
    render(<Badge status="Active" />);

    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("displays Completed status", () => {
    render(<Badge status="Completed" />);

    expect(screen.getByText("Completed")).toBeInTheDocument();
  });
});