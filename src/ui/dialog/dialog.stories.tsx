import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "../button/button";
import { Input } from "../input/input";
import { LoadingOverlay } from "../loading-overlay/loading-overlay";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

const meta = {
  title: "Components/Overlays/Dialog",
  component: Dialog,
  tags: ["test:ui"],
  args: { children: null },
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Information: Story = {
  render: () => (
    <Dialog
      trigger="Ver información"
      triggerProps={{ variant: "outline" }}
      title="Factura enviada"
      description="El cliente recibirá un enlace seguro por email."
    >
      <p className="text-muted-foreground text-sm">
        Podrás consultar el estado desde el historial.
      </p>
      <DialogFooter>
        <DialogClose variant="outline">Entendido</DialogClose>
      </DialogFooter>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("button", { name: "Ver información" }));
    const dialog = await page.findByRole("dialog", { name: "Factura enviada" });
    await expect(dialog).toHaveAccessibleDescription(
      "El cliente recibirá un enlace seguro por email.",
    );
    await userEvent.click(page.getByRole("button", { name: "Entendido" }));
    await waitFor(() => expect(page.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

export const Form: Story = {
  render: function Example() {
    const [open, setOpen] = useState(false);
    const [savedName, setSavedName] = useState("Ana García");
    return (
      <>
        <output>Nombre guardado: {savedName}</output>
        <DialogRoot open={open} onOpenChange={setOpen}>
          <DialogTrigger variant="outline">Editar cliente</DialogTrigger>
          <DialogContent>
            <form
              className="grid gap-5"
              onSubmit={(event) => {
                event.preventDefault();
                const name = new FormData(event.currentTarget).get("name");
                if (typeof name === "string") setSavedName(name);
                setOpen(false);
              }}
            >
              <DialogHeader>
                <DialogTitle>Editar cliente</DialogTitle>
                <DialogDescription>Actualiza los datos de contacto.</DialogDescription>
              </DialogHeader>
              <label className="grid gap-1 text-sm" htmlFor="dialog-client-name">
                Nombre
                <Input id="dialog-client-name" name="name" defaultValue={savedName} required />
              </label>
              <DialogFooter>
                <DialogClose variant="outline">Cancelar</DialogClose>
                <Button type="submit">Guardar cambios</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </DialogRoot>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Editar cliente" }));
    const name = await page.findByRole("textbox", { name: "Nombre" });
    await userEvent.clear(name);
    await userEvent.type(name, "Lucía{Enter}");
    await waitFor(() => expect(page.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("status")).toHaveTextContent("Nombre guardado: Lucía");
  },
};

export const LongContent: Story = {
  render: () => (
    <Dialog trigger="Ver condiciones" triggerProps={{ variant: "outline" }}>
      <DialogHeader>
        <DialogTitle>Condiciones del servicio</DialogTitle>
        <DialogDescription>El contenido se desplaza sin superar el viewport.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 text-sm">
        {Array.from({ length: 16 }, (_, index) => (
          <p key={index}>
            {index + 1}. Estas condiciones detallan el alcance, las responsabilidades y los plazos
            aplicables al servicio contratado.
          </p>
        ))}
      </div>
      <DialogFooter>
        <DialogClose variant="outline">Cerrar</DialogClose>
      </DialogFooter>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Ver condiciones" }));
    const dialog = await page.findByRole("dialog", { name: "Condiciones del servicio" });
    await waitFor(async () => {
      const bounds = dialog.getBoundingClientRect();
      const viewport = canvasElement.ownerDocument.documentElement;
      await expect(bounds.width).toBeLessThanOrEqual(512);
      await expect(bounds.left).toBeGreaterThanOrEqual(15);
      await expect(bounds.right).toBeLessThanOrEqual(viewport.clientWidth - 15);
      await expect(bounds.height).toBeLessThanOrEqual(viewport.clientHeight - 31);
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(["sm", "md", "lg", "xl", "full"] as const).map((size) => (
        <Dialog
          key={size}
          trigger={`Tamaño ${size}`}
          size={size}
          triggerProps={{ variant: "outline" }}
        >
          <DialogHeader>
            <DialogTitle>Una superficie para cada tarea</DialogTitle>
            <DialogDescription>
              El tamaño mediano es el predeterminado. Amplía solo cuando el contenido lo necesita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose variant="outline">Cerrar</DialogClose>
          </DialogFooter>
        </Dialog>
      ))}
    </div>
  ),
};

export const DefaultOpen: Story = {
  render: () => (
    <Dialog trigger="Nuevo registro" defaultOpen triggerProps={{ variant: "outline" }}>
      <DialogHeader>
        <DialogTitle>Nuevo registro</DialogTitle>
        <DialogDescription>
          Un formulario breve no necesita ocupar toda la pantalla.
        </DialogDescription>
      </DialogHeader>
      <label className="grid gap-2 text-sm" htmlFor="new-record-name">
        Nombre
        <Input id="new-record-name" placeholder="Escribe un nombre" />
      </label>
      <DialogFooter>
        <DialogClose variant="outline">Cancelar</DialogClose>
        <DialogClose>Crear registro</DialogClose>
      </DialogFooter>
    </Dialog>
  ),
};

export const Loading: Story = {
  render: () => (
    <Dialog trigger="Consultar historial" triggerProps={{ variant: "outline" }}>
      <DialogHeader>
        <DialogTitle>Historial de actividad</DialogTitle>
        <DialogDescription>Estamos recuperando los últimos movimientos.</DialogDescription>
      </DialogHeader>
      <div className="relative min-h-32" aria-busy="true">
        <LoadingOverlay label="Cargando historial" />
      </div>
      <DialogFooter>
        <DialogClose variant="outline">Cerrar</DialogClose>
      </DialogFooter>
    </Dialog>
  ),
};

export const AdvancedComposition: Story = {
  render: () => (
    <DialogRoot>
      <DialogTrigger asChild>
        <Button variant="outline">Abrir composición avanzada</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Diálogo compuesto</DialogTitle>
      </DialogContent>
    </DialogRoot>
  ),
};
