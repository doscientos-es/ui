import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Input } from "../input/input";
import { FormDialog } from "./form-dialog";

const defaults = { open: true, title: "Editar registro", onOpenChange: vi.fn(), onSubmit: vi.fn() };

function getModalPanel() {
  const panel = screen.getByRole("dialog").parentElement;
  if (!panel) throw new Error("Expected a modal panel.");
  return panel;
}

function getForm() {
  const form = screen.getByRole("dialog").querySelector("form");
  if (!form) throw new Error("Expected a form inside the dialog.");
  return form;
}

describe("FormDialog", () => {
  it("links its title and description and reuses the compact dialog defaults", () => {
    render(
      <FormDialog {...defaults} description="Actualiza los datos.">
        <Input aria-label="Nombre" />
      </FormDialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Editar registro" });
    expect(dialog.getAttribute("aria-describedby")).toBe(
      screen.getByText("Actualiza los datos.").id,
    );
    expect(dialog.getAttribute("data-size")).toBe("md");
    expect(dialog.className).toContain("max-w-[32rem]");
  });

  it("submits with Enter, passes native form data, and leaves closing to the app", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onSubmit = vi.fn((event) => {
      expect(event.defaultPrevented).toBe(true);
      expect(new FormData(event.currentTarget).get("name")).toBe("Ejemplo");
    });
    render(
      <FormDialog {...defaults} onSubmit={onSubmit} onOpenChange={onOpenChange}>
        <Input name="name" aria-label="Nombre" defaultValue="Ejemplo" />
      </FormDialog>,
    );
    await user.click(screen.getByRole("textbox", { name: "Nombre" }));
    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("preserves native required-field validation", async () => {
    const onSubmit = vi.fn();
    render(
      <FormDialog {...defaults} onSubmit={onSubmit}>
        <Input name="name" aria-label="Nombre" required />
      </FormDialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect((screen.getByRole("textbox") as HTMLInputElement).checkValidity()).toBe(false);
  });

  it("blocks outside dismissal by default but supports Cancel and Escape", async () => {
    const onOpenChange = vi.fn();
    render(
      <FormDialog {...defaults} onOpenChange={onOpenChange}>
        <Input aria-label="Nombre" />
      </FormDialog>,
    );
    const dialog = screen.getByRole("dialog");
    await userEvent.click(getModalPanel());
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    onOpenChange.mockClear();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("can opt into outside dismissal", async () => {
    const onOpenChange = vi.fn();
    render(
      <FormDialog {...defaults} isDismissable onOpenChange={onOpenChange}>
        Campos
      </FormDialog>,
    );
    await userEvent.click(getModalPanel());
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it.each(["cancel", "close", "escape", "outside"] as const)(
    "asks before discarding changes through %s",
    async (dismissal) => {
      const onOpenChange = vi.fn();
      render(
        <FormDialog {...defaults} isDirty isDismissable onOpenChange={onOpenChange}>
          <Input name="name" aria-label="Nombre" defaultValue="Ana" />
        </FormDialog>,
      );
      if (dismissal === "cancel")
        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
      if (dismissal === "close")
        await userEvent.click(screen.getByRole("button", { name: "Cerrar diálogo" }));
      if (dismissal === "escape") fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
      if (dismissal === "outside") await userEvent.click(getModalPanel());

      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.getByRole("alertdialog", { name: "¿Descartar los cambios?" })).toBeTruthy();
      await userEvent.click(screen.getByRole("button", { name: "Seguir editando" }));
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(screen.getByRole("textbox", { name: "Nombre" })).toHaveProperty("value", "Ana");
      expect(onOpenChange).not.toHaveBeenCalled();
    },
  );

  it("discards only after confirmation and supports custom confirmation copy", async () => {
    const onOpenChange = vi.fn();
    render(
      <FormDialog
        {...defaults}
        isDirty
        onOpenChange={onOpenChange}
        discardConfirmation={{ title: "¿Salir?", confirmLabel: "Salir sin guardar" }}
      >
        Campos
      </FormDialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("alertdialog", { name: "¿Salir?" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Salir sin guardar" }));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("does not reopen a stale discard confirmation after an external close", async () => {
    const props = { ...defaults, isDirty: true };
    const { rerender } = render(<FormDialog {...props}>Campos</FormDialog>);
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    rerender(
      <FormDialog {...props} open={false}>
        Campos
      </FormDialog>,
    );
    rerender(<FormDialog {...props}>Campos</FormDialog>);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("keeps pending operations open and prevents repeat submissions", async () => {
    const onOpenChange = vi.fn();
    const onSubmit = vi.fn();
    render(
      <FormDialog
        {...defaults}
        isPending
        isDismissable
        onOpenChange={onOpenChange}
        onSubmit={onSubmit}
        pendingLabel="Creando…"
      >
        Campos
      </FormDialog>,
    );
    const dialog = screen.getByRole("dialog");
    const form = getForm();
    expect(form.getAttribute("aria-busy")).toBe("true");
    const progress = screen.getByRole("progressbar", { name: "Creando…" });
    expect(progress.closest("button")?.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "Cancelar" }).hasAttribute("disabled")).toBe(true);
    expect(screen.queryByRole("button", { name: "Cerrar diálogo" })).toBeNull();
    fireEvent.submit(form);
    fireEvent.keyDown(dialog, { key: "Escape" });
    await userEvent.click(getModalPanel());
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("disables only submission when isSubmitDisabled is set", async () => {
    const onSubmit = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <FormDialog {...defaults} isSubmitDisabled onSubmit={onSubmit} onOpenChange={onOpenChange}>
        Campos
      </FormDialog>,
    );
    fireEvent.submit(getForm());
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("re-enables dismissal and submission when the pending operation finishes", async () => {
    const onSubmit = vi.fn();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <FormDialog {...defaults} isPending onSubmit={onSubmit} onOpenChange={onOpenChange}>
        Campos
      </FormDialog>,
    );
    rerender(
      <FormDialog {...defaults} onSubmit={onSubmit} onOpenChange={onOpenChange}>
        Campos
      </FormDialog>,
    );
    expect(screen.getByRole("dialog").querySelector("form")?.hasAttribute("aria-busy")).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar diálogo" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("forwards form attributes and refs without forcing a two-column layout", async () => {
    const formRef = vi.fn();
    render(
      <FormDialog
        {...defaults}
        size="lg"
        bodyClassName="sm:grid-cols-2"
        formProps={{ id: "edit-form", ref: formRef, noValidate: true, className: "custom-form" }}
      >
        Campos
      </FormDialog>,
    );
    const form = document.getElementById("edit-form");
    if (!form) throw new Error("Expected the custom form id.");
    expect(form.hasAttribute("novalidate")).toBe(true);
    expect(form.classList.contains("custom-form")).toBe(true);
    expect(document.querySelector('[data-slot="form-dialog-body"]')?.className).toContain(
      "sm:grid-cols-2",
    );
    await waitFor(() => expect(formRef).toHaveBeenCalledWith(form));
  });

  it("keeps the form header and actions outside the scrollable body", () => {
    render(<FormDialog {...defaults}>Campos</FormDialog>);
    const form = getForm();
    const body = form.querySelector('[data-slot="form-dialog-body"]');
    expect(body?.classList.contains("overflow-y-auto")).toBe(true);
    expect(body?.previousElementSibling?.getAttribute("data-slot")).toBe("dialog-header");
    expect(body?.nextElementSibling?.getAttribute("data-slot")).toBe("dialog-footer");
    expect(form.classList.contains("min-h-0")).toBe(true);
  });

  it("renders nothing while closed", () => {
    render(
      <FormDialog {...defaults} open={false}>
        Campos
      </FormDialog>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
