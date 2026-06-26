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
import { Department } from '@/services/employeeApi';
import { employeeApi } from '@/services/employeeApi';

const ROLES = ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] as const;

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  role: z.enum(ROLES),
  departmentId: z.string().optional(),
  designation: z.string().optional(),
  experienceYears: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  departments: Department[];
  onClose: () => void;
  onCreated: () => void;
}

export function EmployeeFormDialog({ open, departments, onClose, onCreated }: Props) {
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', role: 'EMPLOYEE', departmentId: '', designation: '', experienceYears: '' },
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
      await employeeApi.create({
        fullName: values.fullName,
        email: values.email,
        role: values.role,
        departmentId: values.departmentId ? Number(values.departmentId) : undefined,
        designation: values.designation || undefined,
        experienceYears: values.experienceYears ? Number(values.experienceYears) : undefined,
      });
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to create employee');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Employee</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Stack component="form" id="employee-form" onSubmit={handleSubmit(onSubmit)} spacing={2} mt={1}>
          <Controller
            name="fullName"
            control={control}
            render={({ field, fieldState }) => (
              <TextField {...field} label="Full Name" error={!!fieldState.error} helperText={fieldState.error?.message} />
            )}
          />
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <TextField {...field} label="Email" error={!!fieldState.error} helperText={fieldState.error?.message} />
            )}
          />
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Role">
                {ROLES.map((role) => (
                  <MenuItem key={role} value={role}>
                    {role}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="departmentId"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Department">
                <MenuItem value="">— None —</MenuItem>
                {departments.map((d) => (
                  <MenuItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="designation"
            control={control}
            render={({ field }) => <TextField {...field} label="Designation" />}
          />
          <Controller
            name="experienceYears"
            control={control}
            render={({ field }) => <TextField {...field} label="Experience (years)" type="number" />}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" form="employee-form" variant="contained" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Creating...' : 'Create Employee'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
