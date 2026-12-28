import { describe, expect, it } from 'vitest';

import { cardTaskEdit, givenTaskForm, managedTaskForm } from './card-task-form';
import { emptyOwnTaskForm } from './own-task-form';

import type { CardTaskAccess } from '../entities/card-tasks';
import type { TaskDetail } from '../entities/manager-task';

const access: CardTaskAccess = {
  viewerUserId: 5,
  canSee: true,
  canAdd: true,
  canGive: false,
  canManage: false,
  canComplete: true,
};
const task = {
  id: 1,
  version: 3,
  title: 'Подзвонити',
  description: null,
  dueAt: '2026-12-28T08:00:00Z',
  isUrgent: true,
  assignee: { userId: 5, name: 'Олена' },
  author: { userId: 5, name: 'Олена' },
  customerPublicId: 'c-1',
  customerName: 'Агро',
  leadId: 7,
  leadCompany: 'Агро лід',
  steps: [{ id: 1, text: 'Прайс', isDone: true }],
} as unknown as TaskDetail;

const values = {
  ...emptyOwnTaskForm(new Date(2026, 11, 28)),
  version: 3,
  action: 'write' as const,
  details: 'про знижку',
  dueDate: '2026-12-29',
  dueTime: '14:30',
};

describe('tasks of a card', () => {
  it('lets the author change an own task and only «Завдання менеджерам» change another one', () => {
    const given = { ...task, author: { userId: 1, name: 'Директор' } };
    const foreign = {
      ...task,
      author: { userId: 9, name: 'А' },
      assignee: { userId: 9, name: 'А' },
    };
    expect(cardTaskEdit(task, access)).toBe('own');
    expect(cardTaskEdit(task, { ...access, canAdd: false })).toBeNull();
    expect(cardTaskEdit(given, access)).toBeNull();
    expect(cardTaskEdit(foreign, access)).toBeNull();
    expect(cardTaskEdit(given, { ...access, canManage: true })).toBe('manage');
  });

  it('keeps everything the card form does not show', () => {
    expect(managedTaskForm(task, values)).toMatchObject({
      version: 3,
      title: 'Написати: про знижку',
      dueDate: '2026-12-29',
      dueTime: '14:30',
      assigneeUserId: 5,
      isUrgent: true,
      customer: { publicId: 'c-1', name: 'Агро' },
      lead: { id: 7, company: 'Агро лід' },
      steps: [{ text: 'Прайс', isDone: true }],
    });
  });

  it('gives a new task about the lead of the card', () => {
    const form = givenTaskForm(values, 17, { kind: 'lead', id: 7, name: 'Агро', ownerUserId: 17 });
    expect(form).toMatchObject({
      version: 0,
      assigneeUserId: 17,
      customer: null,
      lead: { id: 7, company: 'Агро' },
    });
  });
});
