import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Link as MuiLink, Paper, TextField, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { authApi } from '@/services/authApi';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { control, handleSubmit, formState } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  });

  const onSubmit = async (values: RegisterForm) => {
    setError(null);
    try {
      await authApi.register(values);
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Registration failed');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Paper elevation={3} sx={{ p: 4, width: 400 }}>
          <Typography variant="h5" fontWeight={700} mb={3}>
            Create WorkFlowX Account
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {submitted && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Registered! Check your email to verify the account, then{' '}
              <MuiLink component={Link} to="/login">log in</MuiLink>.
            </Alert>
          )}

          {!submitted && (
            <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" flexDirection="column" gap={2}>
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
                name="password"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    type="password"
                    label="Password"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Button type="submit" variant="contained" size="large" disabled={formState.isSubmitting}>
                {formState.isSubmitting ? 'Creating account...' : 'Sign Up'}
              </Button>
            </Box>
          )}

          <Typography variant="body2" mt={3} textAlign="center">
            Already have an account? <MuiLink component={Link} to="/login">Sign In</MuiLink>
          </Typography>
        </Paper>
      </motion.div>
    </Box>
  );
}
