import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Task, taskApi } from '@/services/taskApi';
import { TaskStatusSelect } from './TaskStatusSelect';

const PRIORITY_COLOR: Record<string, 'default' | 'info' | 'warning' | 'error'> = {
  LOW: 'default',
  MEDIUM: 'info',
  HIGH: 'warning',
  CRITICAL: 'error',
};

export function MyTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await taskApi.list({ mine: true, limit: 100 });
      setTasks(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={3}>
        My Tasks
      </Typography>

      {!loading && tasks.length === 0 && (
        <Typography color="text.secondary">No tasks assigned to you yet.</Typography>
      )}

      <Stack spacing={2}>
        {tasks.map((task) => (
          <Card key={task.id}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {task.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {task.project_name} • Due {task.due_date ?? '—'} • Est. {task.estimated_hours}h / Actual{' '}
                    {task.actual_hours}h
                  </Typography>
                  <Chip
                    label={task.priority}
                    color={PRIORITY_COLOR[task.priority]}
                    size="small"
                    sx={{ mt: 1 }}
                  />
                </Box>
                <TaskStatusSelect
                  task={task}
                  editable
                  onUpdated={(updated) => setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))}
                />
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
