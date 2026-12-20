import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { Button } from '../components/actions/button/button'
import {
  ActivityActor,
  ActivityOutcomeBadge,
  ActivityTimeline,
  type ActivityTimelineItem,
} from '../components/data-display/activity-timeline/activity-timeline'
import { FieldChanges } from '../components/data-display/field-changes/field-changes'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/data-display/table/table'
import { DataState } from '../components/feedback/data-view-state/data-view-state'
import { DateRangePicker } from '../components/forms/date-range-picker/date-range-picker'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '../components/forms/segmented-control/segmented-control'
import { SelectField } from '../components/forms/select/select'
import { useIsMobile } from '../hooks/use-is-mobile'
import { EntityDetail } from '../patterns/detail-drawer/detail-drawer'
import {
  ActiveFilters,
  FilterBar,
  FilterChip,
  FilterDisclosure,
} from '../patterns/filter-bar/filter-bar'

const people = [
  { id: 'all', name: 'Todas las personas' },
  { id: 'pol', name: 'Pol Gubau' },
  { id: 'gerard', name: 'Gerard Martínez' },
]
const outcomes = [
  { id: 'all', name: 'Todos los resultados' },
  { id: 'success', name: 'Completada' },
  { id: 'failure', name: 'Fallida' },
  { id: 'denied', name: 'Denegada' },
]
const demo: (ActivityTimelineItem & { personId: string | null; day: string })[] = [
  {
    id: '1',
    personId: 'pol',
    day: '2026-12-20',
    title: 'Actualizó la tarifa',
    actor: { name: 'Pol Gubau' },
    occurredAt: '2026-12-20T12:42:00+01:00',
    entity: 'Distribuciones Norte',
    outcome: 'success',
    changes: [{ id: 'p', label: 'Precio', before: '125,00 €', after: '140,00 €' }],
  },
  {
    id: '2',
    personId: 'gerard',
    day: '2026-12-20',
    title: 'Envió una propuesta',
    actor: { name: 'Gerard Martínez' },
    occurredAt: '2026-12-20T11:35:00+01:00',
    entity: 'PROP-2026-048',
    outcome: 'success',
  },
  {
    id: '3',
    personId: 'pol',
    day: '2026-12-20',
    title: 'Modificó el expediente',
    actor: { name: 'LEX MCP', kind: 'mcp' },
    onBehalfOf: 'Pol Gubau',
    occurredAt: '2026-12-20T10:15:00+01:00',
    entity: 'EXP-2026-098',
    outcome: 'success',
    changes: [{ id: 'n', label: 'Notas internas', changed: true }],
  },
  {
    id: '4',
    personId: null,
    day: '2026-12-19',
    title: 'No pudo enviar el recordatorio',
    actor: { name: 'Recordatorios', kind: 'automation' },
    occurredAt: '2026-12-19T17:20:00+01:00',
    outcome: 'failure',
    details: 'Proveedor de correo no disponible.',
  },
]

// This recipe deliberately uses synthetic fixtures. An app must fetch the permitted page
// from its API, resolve actor names through its own directory, and invalidate on access changes.
function ActivityHistory({ canViewTeam = true }: { canViewTeam?: boolean }) {
  const mobile = useIsMobile()
  const [view, setView] = useState('own')
  const [person, setPerson] = useState('all')
  const [outcome, setOutcome] = useState('all')
  const [range, setRange] = useState({ start: '', end: '' })
  const [selected, setSelected] = useState<string>()
  const team = canViewTeam && view === 'team'
  const filtered = demo.filter(
    (event) =>
      (team ? person === 'all' || event.personId === person : event.personId === 'pol') &&
      (outcome === 'all' || event.outcome === outcome) &&
      (!range.start || event.day >= range.start) &&
      (!range.end || event.day <= range.end),
  )
  const active = filtered.find((event) => event.id === selected)
  const activeCount =
    Number(team && person !== 'all') +
    Number(outcome !== 'all') +
    Number(Boolean(range.start || range.end))
  return (
    <section className="bg-card min-w-0 space-y-4 rounded-xl border p-4" aria-label="Actividad">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Actividad</h2>
        {canViewTeam ? (
          <SegmentedControl
            aria-label="Ámbito de actividad"
            value={team ? 'team' : 'own'}
            onChange={(value) => {
              setView(value)
              setPerson('all')
              setSelected(undefined)
            }}
          >
            <SegmentedControlItem value="own">Mi actividad</SegmentedControlItem>
            <SegmentedControlItem value="team">Equipo</SegmentedControlItem>
          </SegmentedControl>
        ) : null}
      </div>
      <FilterBar>
        <FilterDisclosure activeCount={activeCount}>
          <div className="grid w-full gap-3">
            {team ? (
              <SelectField
                label="Persona"
                items={people}
                getItemKey={(item) => item.id}
                getItemLabel={(item) => item.name}
                value={person}
                onChange={(value) => setPerson(String(value ?? 'all'))}
              />
            ) : null}
            <SelectField
              label="Resultado"
              items={outcomes}
              getItemKey={(item) => item.id}
              getItemLabel={(item) => item.name}
              value={outcome}
              onChange={(value) => setOutcome(String(value ?? 'all'))}
            />
            <DateRangePicker
              label="Fecha"
              start={range.start}
              end={range.end}
              onChange={(start, end) => setRange({ start, end })}
              clearable
            />
          </div>
        </FilterDisclosure>
        {activeCount ? (
          <Button
            variant="ghost"
            size="sm"
            onPress={() => {
              setPerson('all')
              setOutcome('all')
              setRange({ start: '', end: '' })
            }}
          >
            Limpiar filtros
          </Button>
        ) : null}
      </FilterBar>
      {activeCount ? (
        <ActiveFilters>
          {team && person !== 'all' ? (
            <FilterChip onRemove={() => setPerson('all')}>
              {people.find((item) => item.id === person)?.name ?? person}
            </FilterChip>
          ) : null}
          {outcome !== 'all' ? (
            <FilterChip onRemove={() => setOutcome('all')}>
              {outcomes.find((item) => item.id === outcome)?.name ?? outcome}
            </FilterChip>
          ) : null}
          {range.start || range.end ? (
            <FilterChip onRemove={() => setRange({ start: '', end: '' })}>
              {[range.start, range.end].filter(Boolean).join(' – ')}
            </FilterChip>
          ) : null}
        </ActiveFilters>
      ) : null}
      {mobile ? (
        <ActivityTimeline events={filtered} timeZone="Europe/Madrid" />
      ) : filtered.length ? (
        <Table density="compact" aria-label="Eventos de actividad">
          <TableHeader>
            <TableRow>
              <TableHead>Persona</TableHead>
              <TableHead>Acción</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Resultado</TableHead>
              <TableHead>
                <span className="sr-only">Detalle</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((event) => (
              <TableRow key={event.id}>
                <TableCell className="min-w-36 whitespace-normal">
                  <ActivityActor actor={event.actor} onBehalfOf={event.onBehalfOf} />
                </TableCell>
                <TableCell className="min-w-40 whitespace-normal">
                  <p className="font-medium">{event.title}</p>
                  {event.entity ? (
                    <p className="text-muted-foreground text-xs">{event.entity}</p>
                  ) : null}
                </TableCell>
                <TableCell>
                  {new Intl.DateTimeFormat('es-ES', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                    timeZone: 'Europe/Madrid',
                  }).format(new Date(event.occurredAt))}
                </TableCell>
                <TableCell>
                  {event.outcome ? <ActivityOutcomeBadge outcome={event.outcome} /> : null}
                </TableCell>
                <TableCell>
                  {event.changes?.length || event.details ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onPress={() => setSelected(event.id)}
                      aria-label={`Ver detalles: ${event.title}`}
                    >
                      Detalle
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <DataState status="empty" message="No hay actividad con estos filtros." />
      )}
      {active ? (
        <EntityDetail
          open
          title={active.title}
          onOpenChange={(open) => {
            if (!open) setSelected(undefined)
          }}
        >
          <div className="space-y-4">
            <ActivityActor actor={active.actor} onBehalfOf={active.onBehalfOf} />
            {active.changes?.length ? <FieldChanges changes={active.changes} /> : null}
            {active.details}
          </div>
        </EntityDetail>
      ) : null}
    </section>
  )
}
const meta = {
  title: 'Application/Recipes/Activity history',
  component: ActivityHistory,
  tags: ['!manifest', 'test:ui'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ActivityHistory>
export default meta
type Story = StoryObj<typeof meta>
export const Team: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByText('Envió una propuesta')).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole('radio', { name: 'Equipo' }))
    await expect(canvas.getByText('Envió una propuesta')).toBeVisible()
    await userEvent.click(canvas.getByRole('radio', { name: 'Mi actividad' }))
    await expect(canvas.queryByText('Envió una propuesta')).not.toBeInTheDocument()
  },
}
export const OwnOnly: Story = {
  args: { canViewTeam: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('radio', { name: 'Equipo' })).not.toBeInTheDocument()
    await expect(canvas.queryByText('Envió una propuesta')).not.toBeInTheDocument()
  },
}
