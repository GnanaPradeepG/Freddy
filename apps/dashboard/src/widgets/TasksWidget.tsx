import { AmbientEntrance, AmbientLabel, AmbientSurface, DisplayText } from '@jarvis/ui';
import type { Task, WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

const MAX_VISIBLE_TASKS = 3;

function TaskRow({ task }: { task: Task }) {
  const marker = task.completed ? '✓' : '□';
  const priorityClass =
    task.priority === 'high'
      ? 'text-ambient-primary'
      : task.priority === 'low'
        ? 'text-ambient-tertiary'
        : 'text-ambient-secondary';

  return (
    <div className="flex items-baseline gap-3">
      <DisplayText as="span" className={priorityClass} family="data" size="body">
        {marker}
      </DisplayText>
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
        <DisplayText
          as="span"
          {...(task.completed ? { className: 'line-through opacity-60' } : {})}
          size="body"
          tone="primary"
        >
          {task.title}
        </DisplayText>
        {task.dueTime ? (
          <DisplayText as="span" family="data" size="quiet" tone="secondary">
            {task.dueTime}
          </DisplayText>
        ) : null}
      </div>
    </div>
  );
}

export function TasksWidget({ instanceId }: WorkspaceWidgetProps) {
  const { tasks } = useWorkspaceContext();
  const visibleTasks = tasks.filter((task) => !task.completed).slice(0, MAX_VISIBLE_TASKS);

  return (
    <AmbientEntrance delayMs={400}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`tasks-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientLabel className="mb-3 block">Today</AmbientLabel>
        <div className="flex w-full flex-col gap-3">
          {visibleTasks.length > 0 ? (
            visibleTasks.map((task) => <TaskRow key={task.id} task={task} />)
          ) : (
            <DisplayText size="body" tone="secondary">
              No tasks for today.
            </DisplayText>
          )}
        </div>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
