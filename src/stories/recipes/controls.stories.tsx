import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from '../../components/actions/button/button'
import { Checkbox } from '../../components/forms/checkbox/checkbox'
import { Input } from '../../components/forms/input/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectList,
  SelectTrigger,
  SelectValue,
} from '../../components/forms/select/select'
import { Switch } from '../../components/forms/switch/switch'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../../components/navigation/menu/menu'

const priorities = [
  { id: 'low', name: 'Baja' },
  { id: 'medium', name: 'Media' },
  { id: 'high', name: 'Alta' },
]

const meta = {
  tags: ['!manifest'],
  title: 'Patterns/Controls',
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Selection: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Checkbox defaultSelected>Enviar un recordatorio</Checkbox>
      <Switch defaultSelected>Activar notificaciones</Switch>
    </div>
  ),
}

export const SelectField: Story = {
  render: function Render() {
    const [value, setValue] = useState<string | number | null>('medium')
    return (
      <Select aria-label="Prioridad" value={value} onChange={setValue} className="w-72">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectList items={priorities}>
            {(priority) => (
              <SelectItem id={priority.id} textValue={priority.name}>
                {priority.name}
              </SelectItem>
            )}
          </SelectList>
        </SelectContent>
      </Select>
    )
  },
}

export const Search: Story = {
  render: () => (
    <Input
      aria-label="Buscar clientes"
      className="w-72"
      placeholder="Buscar clientes…"
      type="search"
    />
  ),
}

export const ActionsMenu: Story = {
  render: () => (
    <MenuTrigger>
      <Button variant="outline">Acciones</Button>
      <MenuContent>
        <Menu aria-label="Acciones de cliente">
          <MenuItem id="edit">Editar</MenuItem>
          <MenuItem id="archive">Archivar</MenuItem>
          <MenuItem id="delete" className="text-destructive">
            Eliminar
          </MenuItem>
        </Menu>
      </MenuContent>
    </MenuTrigger>
  ),
}
