import { describe, expect, it } from 'vitest';

import {
  emptyOwnTaskForm,
  ownTaskFormFromDetail,
  ownTaskTitle,
  validateOwnTaskForm,
} from './own-task-form';

import type { TaskDetail } from '../entities/manager-task';

const person = { userId: 7, name: 'Юлія' };

function detail(title: string): TaskDetail {
  return {
    id: 1,
    number: 'ЗД-0001',
    title,
    status: 'New',
    lane: 'Active',
    isUrgent: false,
    isOverdue: false,
    dueAt: '2026-12-20T08:00:00Z',
    assignee: person,
    customerName: 'ТОВ «Агро»',
    leadCompany: null,
    stepsTotal: 0,
    stepsDone: 0,
    completedAt: null,
    updatedAt: '2026-12-19T08:00:00Z',
    version: 3,
    createdAt: '2026-12-19T08:00:00Z',
    isFromKeepinCrm: false,
    description: 'Надіслати КП',
    author: person,
    customerPublicId: '6f9619ff-8b86-d011-b42d-00cf4fc964ff',
    leadId: null,
    steps: [],
    history: [],
  } as TaskDetail;
}

describe('own task form', () => {
  it('names the task by the action and what exactly', () => {
    expect(ownTaskTitle({ action: 'call', details: ' уточнити тираж ' })).toBe(
      'Подзвонити: уточнити тираж',
    );
    expect(ownTaskTitle({ action: 'write', details: '' })).toBe('Написати');
    expect(ownTaskTitle({ action: 'other', details: 'Підготувати зразок' })).toBe(
      'Підготувати зразок',
    );
  });

  it('reads a saved title back into the action and the details', () => {
    expect(ownTaskFormFromDetail(detail('Подзвонити: уточнити тираж'))).toMatchObject({
      version: 3,
      action: 'call',
      details: 'уточнити тираж',
      description: 'Надіслати КП',
    });
    expect(ownTaskFormFromDetail(detail('Підготувати зразок'))).toMatchObject({
      action: 'other',
      details: 'Підготувати зразок',
    });
  });

  it('asks for the details of «Інше» and a due time', () => {
    const empty = emptyOwnTaskForm(new Date(2026, 11, 19, 12, 0));
    expect(empty).toMatchObject({ action: 'call', dueDate: '2026-12-20', dueTime: '10:00' });
    expect(validateOwnTaskForm(empty)).toEqual({});
    expect(validateOwnTaskForm({ ...empty, action: 'other', dueTime: '' })).toEqual({
      details: 'Напишіть, що зробити.',
      due: 'Вкажіть дату і час.',
    });
  });
});
