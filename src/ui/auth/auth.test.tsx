import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import { AuthMessage, AuthPasswordRequirements, AuthProviderButton, AuthShell } from "./auth";

it("renders the form frame and decorates provider actions without changing their accessible name", () => {
  render(
    <AuthShell title="Inicia sesión" footer={<a href="/ayuda">Ayuda</a>}>
      <AuthProviderButton provider={<span>G</span>}>Continuar con Google</AuthProviderButton>
    </AuthShell>,
  );
  expect(screen.getByRole("heading", { level: 1, name: "Inicia sesión" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Ayuda" })).toBeTruthy();
});

it("announces errors, success and password requirements without relying on colors", () => {
  render(
    <>
      <AuthMessage>No has podido entrar</AuthMessage>
      <AuthMessage tone="success">Contraseña cambiada</AuthMessage>
      <AuthPasswordRequirements
        items={[
          { id: "long", label: "Ocho caracteres", met: true },
          { id: "letter", label: "Una letra", met: false },
        ]}
      />
    </>,
  );
  expect(screen.getByRole("alert").textContent).toContain("No has podido entrar");
  expect(screen.getByRole("status").textContent).toContain("Contraseña cambiada");
  const list = screen.getByRole("list", { name: "Requisitos de contraseña" });
  expect(list.getAttribute("data-slot")).toBe("auth-password-requirements");
  expect(
    within(list)
      .getAllByRole("listitem")
      .map((item) => item.textContent),
  ).toEqual(["Ocho caracteres: Cumplido", "Una letra: Pendiente"]);
});
