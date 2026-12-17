// @vitest-environment jsdom
import { afterEach, it, expect, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Directory } from "./App";

const rick = {
  id: 1,
  name: "Rick Sanchez",
  species: "Human",
  status: "Alive",
  gender: "Male",
  origin: { name: "Earth" },
  location: { name: "Citadel" },
  episode: [],
};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
function open(path: string) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => ({
      ok: true,
      json: async () =>
        url.endsWith("/1") ? rick : { results: [rick], info: { next: null } },
    })),
  );
  render(
    <MemoryRouter initialEntries={[path]}>
      <Directory />
    </MemoryRouter>,
  );
}
it("abre la ficha desde la tarjeta y vuelve", async () => {
  open("/");
  fireEvent.click(await screen.findByRole("link", { name: rick.name }));
  expect(await screen.findByText("Citadel")).toBeTruthy();
  fireEvent.click(screen.getByText(/Volver/));
  expect(await screen.findByRole("link", { name: rick.name })).toBeTruthy();
});
it("abre directamente la ficha", async () => {
  open("/character/1");
  expect(await screen.findByText("Earth")).toBeTruthy();
  expect(fetch).toHaveBeenCalledWith(
    "https://rickandmortyapi.com/api/character/1",
    expect.anything(),
  );
});
