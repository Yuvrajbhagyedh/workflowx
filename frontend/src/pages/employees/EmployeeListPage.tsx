import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useEffect, useState } from 'react';
import { useAppSelector } from '@/app/hooks';
import { departmentApi, Department, Employee, employeeApi } from '@/services/employeeApi';
import { EmployeeFormDialog } from './EmployeeFormDialog';

const columns: GridColDef<Employee>[] = [
  { field: 'employee_code', headerName: 'Code', width: 100 },
  { field: 'full_name', headerName: 'Name', flex: 1, minWidth: 160 },
  { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
  { field: 'role', headerName: 'Role', width: 110 },
  { field: 'department_name', headerName: 'Department', width: 150 },
  { field: 'designation', headerName: 'Designation', width: 160 },
  {
    field: 'is_active',
    headerName: 'Status',
    width: 110,
    renderCell: (params) => (
      <Chip
        label={params.value ? 'Active' : 'Inactive'}
        color={params.value ? 'success' : 'default'}
        size="small"
      />
    ),
  },
];

export function EmployeeListPage() {
  const user = useAppSelector((state) => state.auth.user);
  const canManage = user?.role === 'ADMIN' || user?.role === 'HR';

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [total, setTotal] = useState(0);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const res = await employeeApi.list({ page: 1, limit: 50 });
      setEmployees(res.data);
      setTotal(res.meta.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
    departmentApi.list().then(setDepartments);
  }, []);

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Employees
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {total} total
          </Typography>
        </Box>
        {canManage && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Add Employee
          </Button>
        )}
      </Stack>

      <Box sx={{ height: 560, width: '100%' }}>
        <DataGrid
          rows={employees}
          columns={columns}
          loading={loading}
          getRowId={(row) => row.id}
          disableRowSelectionOnClick
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          pageSizeOptions={[10, 25, 50]}
        />
      </Box>

      <EmployeeFormDialog
        open={dialogOpen}
        departments={departments}
        onClose={() => setDialogOpen(false)}
        onCreated={loadEmployees}
      />
    </Box>
  );
}
