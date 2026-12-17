
// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";

import "@testing-library/jest-dom/vitest";
import Auth from "./Auth.jsx";

describe("Auth component", () => {
  const onLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function fillLoginForm(email, password) {
    const inputs = screen.getAllByRole("textbox");
    const passwordInput = document.querySelector(
      'input[type="password"]'
    );

    fireEvent.change(inputs[0], {
      target: { value: email },
    });

    fireEvent.change(passwordInput, {
      target: { value: password },
    });
  }

  it("displays the login form", () => {
    render(<Auth onLogin={onLogin} />);

    expect(
      screen.getByRole("heading", { name: "Login" })
    ).toBeInTheDocument();

    expect(screen.getByRole("textbox")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Login" })
    ).toBeInTheDocument();
  });

  it("successfully logs in", async () => {
    const loginData = {
      accessToken: "test-access-token",
      refreshToken: "test-refresh-token",
      user: { email: "test@example.com" },
    };

    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => loginData,
    });

    render(<Auth onLogin={onLogin} />);

    fillLoginForm("test@example.com", "password123");

    fireEvent.click(
      screen.getByRole("button", { name: "Login" })
    );

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith(loginData);
    });
  });

  it("displays an error for invalid login", async () => {
    globalThis.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({
        message: "Invalid email or password",
      }),
    });

    render(<Auth onLogin={onLogin} />);

    fillLoginForm("wrong@example.com", "wrongpass123");

    fireEvent.click(
      screen.getByRole("button", { name: "Login" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password"
    );

    expect(onLogin).not.toHaveBeenCalled();
  });

  it("switches to registration mode", () => {
    render(<Auth onLogin={onLogin} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Create account" })
    );

    expect(
      screen.getByRole("heading", { name: "Create Account" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Register" })
    ).toBeInTheDocument();
  });
});
