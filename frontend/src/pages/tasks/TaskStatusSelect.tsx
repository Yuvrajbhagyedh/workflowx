import { MenuItem, Select } from '@mui/material';
import { Task, taskApi } from '@/services/taskApi';

const STATUSES: Task['status'][] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'BLOCKED'];

const STATUS_PROGRESS: Record<Task['status'], number> = {
  TODO: 0,
  IN_PROGRESS: 40,
  IN_REVIEW: 80,
  DONE: 100,
  BLOCKED: 0,
};

interface Props {
  task: Task;
  editable: boolean;
  onUpdated: (task: Task) => void;
}

export function TaskStatusSelect({ task, editable, onUpdated }: Props) {
  const handleChange = async (status: Task['status']) => {
    const updated = await taskApi.update(task.id, {
      status,
      progressPercent: STATUS_PROGRESS[status],
    });
    onUpdated(updated);
  };

  return (
    <Select
      size="small"
      value={task.status}
      disabled={!editable}
      onChange={(e) => handleChange(e.target.value as Task['status'])}
      sx={{ minWidth: 140 }}
    >
      {STATUSES.map((s) => (
        <MenuItem key={s} value={s}>
          {s.replace('_', ' ')}
        </MenuItem>
      ))}
    </Select>
  );
}
