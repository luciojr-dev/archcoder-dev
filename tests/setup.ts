import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

beforeEach(() => {
  if (typeof window !== "undefined") {
    if (window.localStorage) {
      window.localStorage.clear();
    }
    if (window.history && typeof window.history.replaceState === "function") {
      window.history.replaceState(null, "", "/");
    }
  }
});

afterEach(() => {
  cleanup();
});
