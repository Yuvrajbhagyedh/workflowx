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
import { Employee } from '@/services/employeeApi';
import { projectApi } from '@/services/projectApi';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

const schema = z.object({
  name: z.string().min(2, 'Project name is required'),
  clientName: z.string().optional(),
  managerId: z.string().min(1, 'Manager is required'),
  priority: z.enum(PRIORITIES),
  budget: z.string().optional(),
  deadline: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  managers: Employee[];
  onClose: () => void;
  onCreated: () => void;
}

export function ProjectFormDialog({ open, managers, onClose, onCreated }: Props) {
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', clientName: '', managerId: '', priority: 'MEDIUM', budget: '', deadline: '' },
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
      await projectApi.create({
        name: values.name,
        clientName: values.clientName || undefined,
        managerId: Number(values.managerId),
        priority: values.priority,
        budget: values.budget ? Number(values.budget) : undefined,
        deadline: values.deadline || undefined,
      });
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to create project');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>New Project</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Stack component="form" id="project-form" onSubmit={handleSubmit(onSubmit)} spacing={2} mt={1}>
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <TextField {...field} label="Project Name" error={!!fieldState.error} helperText={fieldState.error?.message} />
            )}
          />
          <Controller
            name="clientName"
            control={control}
            render={({ field }) => <TextField {...field} label="Client Name" />}
          />
          <Controller
            name="managerId"
            control={control}
            render={({ field, fieldState }) => (
              <TextField {...field} select label="Manager" error={!!fieldState.error} helperText={fieldState.error?.message}>
                {managers.map((m) => (
                  <MenuItem key={m.id} value={String(m.id)}>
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
            name="budget"
            control={control}
            render={({ field }) => <TextField {...field} label="Budget" type="number" />}
          />
          <Controller
            name="deadline"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Deadline" type="date" InputLabelProps={{ shrink: true }} />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" form="project-form" variant="contained" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Creating...' : 'Create Project'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
