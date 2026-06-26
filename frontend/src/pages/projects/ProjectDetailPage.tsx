import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { Employee, employeeApi } from '@/services/employeeApi';
import { Project, ProjectMember, projectApi } from '@/services/projectApi';
import { Task, taskApi } from '@/services/taskApi';
import { AddMemberDialog } from './AddMemberDialog';
import { TaskFormDialog } from './TaskFormDialog';
import { TaskStatusSelect } from '../tasks/TaskStatusSelect';

export function ProjectDetailPage() {
  const { id } = useParams();
  const projectId = Number(id);
  const user = useAppSelector((state) => state.auth.user);
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [project, setProject] = useState<(Project & { members: ProjectMember[] }) | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [memberDialogOpen, setMemberDialogOpen] = useState(false);

  const load = async () => {
    const [proj, taskRes] = await Promise.all([
      projectApi.getById(projectId),
      taskApi.list({ projectId, limit: 100 }),
    ]);
    setProject(proj);
    setTasks(taskRes.data);
  };

  useEffect(() => {
    load();
    if (canManage) {
      employeeApi.list({ page: 1, limit: 100 }).then((res) => setAllEmployees(res.data));
    }
  }, [projectId, canManage]);

  if (!project) return null;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            {project.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {project.client_name ?? 'Internal'} • Manager: {project.manager_name}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Chip label={project.priority} size="small" />
          <Chip label={project.status} variant="outlined" size="small" />
        </Stack>
      </Stack>

      <Box mb={3}>
        <Stack direction="row" justifyContent="space-between" mb={0.5}>
          <Typography variant="body2">Overall Progress</Typography>
          <Typography variant="body2">{project.progress_percent}%</Typography>
        </Stack>
        <LinearProgress variant="determinate" value={project.progress_percent} sx={{ height: 8, borderRadius: 1 }} />
      </Box>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="h6">Team</Typography>
              {canManage && (
                <Button size="small" startIcon={<PersonAddIcon />} onClick={() => setMemberDialogOpen(true)}>
                  Add
                </Button>
              )}
            </Stack>
            <List dense>
              {project.members.map((m) => (
                <ListItem key={m.employee_id} disableGutters>
                  <ListItemText primary={m.full_name} secondary={m.designation} />
                </ListItem>
              ))}
              {project.members.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No members yet.
                </Typography>
              )}
            </List>
          </CardContent>
        </Card>

        <Card sx={{ flex: 2 }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="h6">Tasks</Typography>
              {canManage && (
                <Button size="small" startIcon={<AddIcon />} onClick={() => setTaskDialogOpen(true)}>
                  Add Task
                </Button>
              )}
            </Stack>
            <List dense>
              {tasks.map((task) => (
                <ListItem
                  key={task.id}
                  disableGutters
                  secondaryAction={
                    <TaskStatusSelect
                      task={task}
                      editable={user?.id !== undefined}
                      onUpdated={(updated) =>
                        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
                      }
                    />
                  }
                >
                  <ListItemText
                    primary={task.title}
                    secondary={`${task.assignee_name} • ${task.priority} • ${task.progress_percent}%`}
                  />
                </ListItem>
              ))}
              {tasks.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No tasks yet.
                </Typography>
              )}
            </List>
          </CardContent>
        </Card>
      </Stack>

      <TaskFormDialog
        open={taskDialogOpen}
        projectId={projectId}
        members={project.members}
        onClose={() => setTaskDialogOpen(false)}
        onCreated={load}
      />
      <AddMemberDialog
        open={memberDialogOpen}
        projectId={projectId}
        allEmployees={allEmployees}
        currentMembers={project.members}
        onClose={() => setMemberDialogOpen(false)}
        onAdded={load}
      />
    </Box>
  );
}
