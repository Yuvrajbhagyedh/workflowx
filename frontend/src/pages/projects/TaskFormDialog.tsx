import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ProjectMember } from '@/services/projectApi';
import { taskApi } from '@/services/taskApi';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

const schema = z.object({
  title: z.string().min(2, 'Title is required'),
  assignedTo: z.string().min(1, 'Assignee is required'),
  priority: z.enum(PRIORITIES),
  estimatedHours: z.string().optional(),
  dueDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  projectId: number;
  members: ProjectMember[];
  onClose: () => void;
  onCreated: () => void;
}

export function TaskFormDialog({ open, projectId, members, onClose, onCreated }: Props) {
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', assignedTo: '', priority: 'MEDIUM', estimatedHours: '', dueDate: '' },
  });

  useEffect(() => {
    if (open) {
      reset();
      setError(null);
    }
  }, [open, reset]);

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await taskApi.create({
        projectId,
        title: values.title,
        assignedTo: Number(values.assignedTo),
        priority: values.priority,
        estimatedHours: values.estimatedHours ? Number(values.estimatedHours) : undefined,
        dueDate: values.dueDate || undefined,
      });
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to create task');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Task</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {members.length === 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            This project has no members yet. Add employees to the project before assigning tasks.
          </Alert>
        )}
        <Stack component="form" id="task-form" onSubmit={handleSubmit(onSubmit)} spacing={2} mt={1}>
          <Controller
            name="title"
            control={control}
            render={({ field, fieldState }) => (
              <TextField {...field} label="Task Title" error={!!fieldState.error} helperText={fieldState.error?.message} />
            )}
          />
          <Controller
            name="assignedTo"
            control={control}
            render={({ field, fieldState }) => (
              <TextField {...field} select label="Assign To" error={!!fieldState.error} helperText={fieldState.error?.message}>
                {members.map((m) => (
                  <MenuItem key={m.employee_id} value={String(m.employee_id)}>
                    {m.full_name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Priority">
                {PRIORITIES.map((p) => (
                  <MenuItem key={p} value={p}>
                    {p}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="estimatedHours"
            control={control}
            render={({ field }) => <TextField {...field} label="Estimated Hours" type="number" />}
          />
          <Controller
            name="dueDate"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Due Date" type="date" InputLabelProps={{ shrink: true }} />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" form="task-form" variant="contained" disabled={formState.isSubmitting || members.length === 0}>
          {formState.isSubmitting ? 'Creating...' : 'Create Task'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
