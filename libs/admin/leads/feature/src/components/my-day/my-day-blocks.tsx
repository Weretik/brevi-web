import { MyDayBlock, MyDayLeadRow, MyDayOwnTaskForm, MyDayTaskRow } from '@admin/leads/ui';
import { Box } from '@mui/material';

import type { MyDayState } from '../../hooks/my-day/use-my-day';
import type { useOwnTask } from '../../hooks/my-day/use-own-task';
import type { MyDay, MyDayTask } from '@admin/leads/model';

interface Props {
  day: MyDay;
  state: MyDayState;
  ownTask: ReturnType<typeof useOwnTask>;
  now: Date;
  isToday: boolean;
  /** «Мої завдання» edit: the checkbox «Готово». */
  canDone: boolean;
  /** «Мій день» edit: the form of own reminders. */
  canAdd: boolean;
  onOpenLead: (id: number) => void;
}

const clientHref = (publicId: string) =>
  `/crm/counterparties/clients/${encodeURIComponent(publicId)}`;

const openCount = (list: readonly MyDayTask[]) => list.filter((x) => x.status !== 'Done').length;

/** «Прострочені завдання» when there are any, then the four blocks of the day in two columns (one when narrow). */
export function MyDayBlocks({
  day,
  state,
  ownTask,
  now,
  isToday,
  canDone,
  canAdd,
  onOpenLead,
}: Props) {
  const tasks = state.tasks ?? { FromManager: [], Crm: [], Own: [] };
  const rows = (list: readonly MyDayTask[]) =>
    list.map((task) => (
      <MyDayTaskRow
        key={task.id}
        task={task}
        now={now}
        busy={!canDone || state.doneId !== null}
        onDone={state.done}
        onOpenLead={onOpenLead}
        clientHref={clientHref}
      />
    ));
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
        gap: 2,
        alignItems: 'start',
      }}
    >
      {day.overdueTasks.length > 0 && (
        <Box sx={{ gridColumn: '1 / -1' }}>
          <MyDayBlock
            id="my-day-overdue"
            title="Прострочені завдання"
            count={day.overdueTasks.length}
            empty=""
          >
            {rows(day.overdueTasks)}
          </MyDayBlock>
        </Box>
      )}
      <MyDayBlock
        id="my-day-leads"
        title={isToday ? 'Мої ліди — ще не оброблені' : 'Мої ліди на цей день'}
        count={day.leads.length}
        empty={
          isToday
            ? 'На сьогодні дзвінків немає. Візьміть вільних лідів у «Ліди».'
            : 'На цей день дзвінків не заплановано.'
        }
      >
        {day.leads.map((lead) => (
          <MyDayLeadRow key={lead.id} lead={lead} now={now} onCall={onOpenLead} />
        ))}
      </MyDayBlock>
      <MyDayBlock
        id="my-day-from-manager"
        title="Завдання від керівника"
        count={openCount(tasks.FromManager)}
        rowCount={tasks.FromManager.length}
        empty="Завдань від керівника немає."
      >
        {rows(tasks.FromManager)}
      </MyDayBlock>
      <MyDayBlock
        id="my-day-crm"
        title="CRM: по клієнтах і лідах"
        count={openCount(tasks.Crm)}
        rowCount={tasks.Crm.length}
        empty="Завдань по клієнтах і лідах немає."
      >
        {rows(tasks.Crm)}
      </MyDayBlock>
      <MyDayBlock
        id="my-day-own"
        title="Мої нагадування собі"
        count={openCount(tasks.Own)}
        rowCount={tasks.Own.length}
        empty="Нагадувань на цей день немає."
        footer={
          canAdd && (
            <MyDayOwnTaskForm
              values={ownTask.values}
              errors={ownTask.errors}
              showErrors={ownTask.showErrors}
              saving={ownTask.saving}
              onChange={ownTask.change}
              onSubmit={ownTask.submit}
            />
          )
        }
      >
        {rows(tasks.Own)}
      </MyDayBlock>
    </Box>
  );
}
