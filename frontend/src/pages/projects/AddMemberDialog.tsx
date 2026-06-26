import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { useState } from 'react';
import { Employee } from '@/services/employeeApi';
import { ProjectMember, projectApi } from '@/services/projectApi';

interface Props {
  open: boolean;
  projectId: number;
  allEmployees: Employee[];
  currentMembers: ProjectMember[];
  onClose: () => void;
  onAdded: () => void;
}

export function AddMemberDialog({ open, projectId, allEmployees, currentMembers, onClose, onAdded }: Props) {
  const [selected, setSelected] = useState('');
  const memberIds = new Set(currentMembers.map((m) => m.employee_id));
  const available = allEmployees.filter((e) => !memberIds.has(e.id));

  const handleAdd = async () => {
    if (!selected) return;
    await projectApi.addMembers(projectId, [Number(selected)]);
    setSelected('');
    onAdded();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Add Team Member</DialogTitle>
      <DialogContent>
        <TextField
          select
          fullWidth
          label="Employee"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          sx={{ mt: 1 }}
        >
          {available.map((e) => (
            <MenuItem key={e.id} value={String(e.id)}>
              {e.full_name} ({e.designation ?? e.role})
            </MenuItem>
          ))}
        </TextField>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleAdd} disabled={!selected}>
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}
