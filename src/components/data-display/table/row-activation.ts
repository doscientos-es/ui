import type { MouseEvent } from 'react'

const interactive = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[data-row-action]',
  ...[
    'link',
    'button',
    'menuitem',
    'checkbox',
    'radio',
    'switch',
    'combobox',
    'slider',
    'tab',
    'option',
    'textbox',
  ].map((role) => '[role="' + role + '"]'),
].join(',')

/** The primary link/button in the row remains the keyboard target. */
export function activateTableRow(event: MouseEvent<HTMLTableRowElement>, open: () => void) {
  const { currentTarget: row, target } = event
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return
  const node = target as Node
  if (!row.contains(node)) return
  const element = node.nodeType === 1 ? (node as Element) : node.parentElement
  if (
    !element ||
    element.closest('tr') !== row ||
    element.closest(interactive) ||
    row.ownerDocument.getSelection()?.toString()
  )
    return
  open()
}
