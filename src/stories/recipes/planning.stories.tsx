import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { ActivityTimeline } from '../../components/data-display/activity-timeline/activity-timeline'
import { MetricCard } from '../../components/data-display/metric-card/metric-card'
import { MetricGrid } from '../../components/data-display/metric-grid/metric-grid'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '../../components/forms/segmented-control/segmented-control'
import { useIsMobile } from '../../hooks/use-is-mobile'
import { Calendar, type CalendarItem, type CalendarView } from '../../patterns/calendar/calendar'
import { PageHeader, PageStack } from '../../patterns/page-header/page-header'
const day = new Date(2026, 11, 21)
const resources = [
  { id: 'a', label: 'Equipo A' },
  { id: 'b', label: 'Equipo B' },
]
const initial: CalendarItem[] = [
  {
    id: '1',
    title: 'Recogida programada',
    start: new Date(2026, 11, 21, 8),
    end: new Date(2026, 11, 21, 10),
    resourceId: 'a',
  },
  {
    id: '2',
    title: 'Entrega de material',
    start: new Date(2026, 11, 21, 9),
    end: new Date(2026, 11, 21, 11),
    resourceId: 'b',
  },
]
function Planning() {
  const mobile = useIsMobile()
  const [view, setView] = useState<CalendarView>('day')
  const [events, setEvents] = useState(initial)
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <PageStack>
      <PageHeader
        heading="Planificación"
        description="Agenda operativa del equipo"
        actions={
          <SegmentedControl
            aria-label="Vista de calendario"
            value={view}
            onChange={(value) => setView(value as CalendarView)}
          >
            <SegmentedControlItem value="day">Día</SegmentedControlItem>
            <SegmentedControlItem value="week">Semana</SegmentedControlItem>
            <SegmentedControlItem value="agenda">Agenda</SegmentedControlItem>
          </SegmentedControl>
        }
      />
      <MetricGrid columns={2}>
        <MetricCard label="Servicios" value={events.length} />
        <MetricCard label="Equipos" value={resources.length} />
      </MetricGrid>
      <Calendar
        aria-label="Planificación de servicios"
        items={events}
        value={day}
        view={mobile ? 'agenda' : view}
        resources={resources}
        onItemClick={(event) => setSelected(String(event.title))}
        onItemMove={(change) =>
          setEvents((items) =>
            items.map((item) =>
              item.id === change.item.id
                ? { ...item, start: change.start, end: change.end, resourceId: change.resourceId }
                : item,
            ),
          )
        }
      />
      {selected && <output>Servicio seleccionado: {selected}</output>}
      <ActivityTimeline
        events={[
          {
            id: 'event-1',
            title: 'Planificación revisada',
            occurredAt: '2026-12-20T10:00:00+01:00',
            outcome: 'success',
            actor: { name: 'Equipo de coordinación' },
          },
        ]}
      />
    </PageStack>
  )
}
const meta = {
  tags: ['!manifest'],
  title: 'Application/Recipes/Planning and resources',
  component: Planning,
} satisfies Meta<typeof Planning>
export default meta
export const Schedule: StoryObj<typeof meta> = {}
