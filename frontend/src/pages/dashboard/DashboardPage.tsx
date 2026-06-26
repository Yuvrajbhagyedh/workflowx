import { Card, CardContent, Grid, Typography } from '@mui/material';
import { useAppSelector } from '@/app/hooks';

export function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" fontWeight={700}>
          Welcome back, {user?.fullName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Role: {user?.role}
        </Typography>
      </Grid>
      {['Employees', 'Active Projects', 'Open Tasks', 'Pending Leaves'].map((label) => (
        <Grid item xs={12} sm={6} md={3} key={label}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                —
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
