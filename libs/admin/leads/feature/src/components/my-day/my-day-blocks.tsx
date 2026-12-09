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
  /** «Мої завдання» edit: the checkbox «Готово». */
  canDone: boolean;
  /** «Мій день» edit: the form of own reminders. */
  canAdd: boolean;
  onOpenLead: (id: number) => void;
}

const clientHref = (publicId: string) =>
  `/crm/counterparties/clients/${encodeURIComponent(publicId)}`;

/** The four blocks of «Мій день» in two columns (one on a narrow screen). */
export function MyDayBlocks({ day, state, ownTask, now, canDone, canAdd, onOpenLead }: Props) {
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
      <MyDayBlock
        id="my-day-leads"
        title="Мої ліди — ще не оброблені"
        count={day.leads.length}
        empty="На сьогодні дзвінків немає. Візьміть вільних лідів у «Ліди»."
      >
        {day.leads.map((lead) => (
          <MyDayLeadRow key={lead.id} lead={lead} now={now} onCall={onOpenLead} />
        ))}
      </MyDayBlock>
      <MyDayBlock
        id="my-day-from-manager"
        title="Завдання від керівника"
        count={tasks.FromManager.length}
        empty="Нових завдань від керівника немає."
      >
        {rows(tasks.FromManager)}
      </MyDayBlock>
      <MyDayBlock
        id="my-day-crm"
        title="CRM: по клієнтах і лідах"
        count={tasks.Crm.length}
        empty="Сьогодні нікому не треба передзвонювати."
      >
        {rows(tasks.Crm)}
      </MyDayBlock>
      <MyDayBlock
        id="my-day-own"
        title="Мої нагадування собі"
        count={tasks.Own.length}
        empty="Нагадувань на сьогодні немає."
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
