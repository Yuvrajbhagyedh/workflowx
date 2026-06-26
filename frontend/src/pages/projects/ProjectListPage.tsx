import AddIcon from '@mui/icons-material/Add';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { Employee, employeeApi } from '@/services/employeeApi';
import { Project, projectApi } from '@/services/projectApi';
import { ProjectFormDialog } from './ProjectFormDialog';

const PRIORITY_COLOR: Record<string, 'default' | 'info' | 'warning' | 'error'> = {
  LOW: 'default',
  MEDIUM: 'info',
  HIGH: 'warning',
  CRITICAL: 'error',
};

export function ProjectListPage() {
  const user = useAppSelector((state) => state.auth.user);
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [managers, setManagers] = useState<Employee[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await projectApi.list({ page: 1, limit: 50 });
      setProjects(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    if (canManage) {
      employeeApi.list({ page: 1, limit: 100 }).then((res) => {
        setManagers(res.data.filter((e) => e.role === 'MANAGER' || e.role === 'ADMIN'));
      });
    }
  }, [canManage]);

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={700}>
          Projects
        </Typography>
        {canManage && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            New Project
          </Button>
        )}
      </Stack>

      {!loading && projects.length === 0 && (
        <Typography color="text.secondary">No projects yet.</Typography>
      )}

      <Stack spacing={2}>
        {projects.map((project) => (
          <Card key={project.id} sx={{ cursor: 'pointer' }} onClick={() => navigate(`/projects/${project.id}`)}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h6">{project.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {project.client_name ?? 'Internal'} • Manager: {project.manager_name}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Chip label={project.priority} color={PRIORITY_COLOR[project.priority]} size="small" />
                  <Chip label={project.status} variant="outlined" size="small" />
                </Stack>
              </Stack>
              <Box mt={2}>
                <Stack direction="row" justifyContent="space-between" mb={0.5}>
                  <Typography variant="caption" color="text.secondary">
                    Progress
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {project.progress_percent}%
                  </Typography>
                </Stack>
                <LinearProgress variant="determinate" value={project.progress_percent} />
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <ProjectFormDialog
        open={dialogOpen}
        managers={managers}
        onClose={() => setDialogOpen(false)}
        onCreated={loadProjects}
      />
    </Box>
  );
}
