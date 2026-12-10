import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "../button/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../dialog/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "./drawer";

describe("Drawer", () => {
  it("opens an accessible dialog from its text trigger and closes it", async () => {
    const user = userEvent.setup();
    render(
      <Drawer
        trigger="Abrir filtros"
        triggerProps={{ variant: "outline" }}
        title="Filtros"
        description="Limita los resultados."
      >
        <input aria-label="Estado" />
      </Drawer>,
    );
    await user.click(screen.getByRole("button", { name: "Abrir filtros" }));
    const dialog = screen.getByRole("dialog", {
      name: "Filtros",
      description: "Limita los resultados.",
    });
    expect(dialog.firstElementChild?.getAttribute("data-slot")).toBe("drawer-header");
    await user.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog", { name: "Filtros" })).toBeNull();
  });

  it("opens from a custom trigger in the simple API", async () => {
    const user = userEvent.setup();
    render(
      <Drawer trigger={<Button variant="ghost">Abrir filtros</Button>}>
        <DrawerTitle>Filtros</DrawerTitle>
      </Drawer>,
    );

    await user.click(screen.getByRole("button", { name: "Abrir filtros" }));
    expect(screen.getByRole("dialog", { name: "Filtros" })).toBeTruthy();
  });

  it("supports advanced composition with a custom trigger", async () => {
    const user = userEvent.setup();
    render(
      <DrawerTrigger>
        <Button>Abrir filtros</Button>
        <DrawerContent>
          <DrawerTitle>Filtros</DrawerTitle>
          <DrawerDescription>Elige un estado.</DrawerDescription>
        </DrawerContent>
      </DrawerTrigger>,
    );

    await user.click(screen.getByRole("button", { name: "Abrir filtros" }));
    expect(
      screen.getByRole("dialog", { name: "Filtros", description: "Elige un estado." }),
    ).toBeTruthy();
  });

  it("keeps a controlled drawer open while interacting with a nested dialog", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Drawer open onOpenChange={onOpenChange} showCloseButton={false}>
        <DrawerTitle>Ficha del lead</DrawerTitle>
        <Dialog>
          <DialogTrigger>Registrar llamada</DialogTrigger>
          <DialogContent>
            <DialogTitle>Registrar llamada</DialogTitle>
            <input aria-label="Notas de la llamada" />
          </DialogContent>
        </Dialog>
      </Drawer>,
    );

    await user.click(screen.getByRole("button", { name: "Registrar llamada" }));
    await user.click(screen.getByRole("textbox", { name: "Notas de la llamada" }));

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByText("Ficha del lead")).toBeTruthy();
  });

  it("uses dialogProps to provide an accessible name without a visual title", () => {
    render(
      <Drawer open showCloseButton={false} dialogProps={{ "aria-label": "Filtros avanzados" }}>
        <p>Configura los filtros.</p>
      </Drawer>,
    );

    expect(screen.getByRole("dialog", { name: "Filtros avanzados" })).toBeTruthy();
  });

  it("constrains the panel height and lets long content scroll within it", () => {
    render(
      <Drawer open>
        <DrawerTitle>Detalle</DrawerTitle>
        <p>Contenido largo.</p>
      </Drawer>,
    );
    const dialog = screen.getByRole("dialog");
    const panel = dialog.parentElement;
    expect(dialog.classList.contains("min-h-0")).toBe(true);
    expect(dialog.classList.contains("overflow-y-auto")).toBe(true);
    expect(panel?.classList.contains("max-h-dvh")).toBe(true);
    expect(panel?.classList.contains("overflow-hidden")).toBe(true);
    expect(panel?.classList.contains("data-[side=right]:max-w-[24rem]")).toBe(true);
    expect(panel?.getAttribute("data-close-button")).toBe("true");
  });
});
