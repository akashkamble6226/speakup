
import { useEffect, useState } from 'react';
import {
  Avatar,
  Button,
  Card,
  Input,
  message,
  Modal,
  Select,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import AdminLayout from './AdminLayout';
import {
  getAdminUsers,
  updateAdminUserRole,
  type AdminUser,
} from '../../services/adminServices';

const { Title, Text } = Typography;

export default function AdminAccess() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<'ADMIN' | 'STUDENT'>(
    'STUDENT',
  );
  const [updating, setUpdating] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getAdminUsers();
      setUsers(data);
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Unable to load users',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const openRoleModal = (user: AdminUser) => {
    setSelectedUser(user);
    setSelectedRole(user.roles[0] === 'ADMIN' ? 'ADMIN' : 'STUDENT');
  };

  const closeRoleModal = () => {
    if (updating) return;
    setSelectedUser(null);
  };

  const handleRoleUpdate = async () => {
    if (!selectedUser) return;

    try {
      setUpdating(true);

      await updateAdminUserRole(selectedUser.id, selectedRole);

      message.success(
        `${selectedUser.name}'s role updated to ${selectedRole}`,
      );

      setSelectedUser(null);
      await fetchUsers();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Unable to update role',
      );
    } finally {
      setUpdating(false);
    }
  };

  const columns: ColumnsType<AdminUser> = [
    {
      title: 'USER',
      key: 'user',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar>{record.name.charAt(0).toUpperCase()}</Avatar>
          <div>
            <div style={{ fontWeight: 600 }}>{record.name}</div>
            <Text type="secondary">{record.email}</Text>
          </div>
        </div>
      ),
    },
    {
      title: 'ROLE',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => {
        const role = roles[0];

        return role ? (
          <Tag color={role === 'ADMIN' ? 'purple' : 'green'}>
            {role}
          </Tag>
        ) : (
          <Tag color="default">NO ROLE</Tag>
        );
      },
    },
    {
      title: 'STATUS',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'ACTIVE' ? 'success' : 'default'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'ACTION',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          onClick={() => openRoleModal(record)}
        >
          Manage Role
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout activePage="Access">
      <div style={{ padding: 24 }}>
        <Title level={3}>Access Management</Title>
        <Text type="secondary">
          Manage registered users and their platform access.
        </Text>

        <Card style={{ marginTop: 24 }}>
          <Input
            placeholder="Search users by name or email..."
            allowClear
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ maxWidth: 380, marginBottom: 24 }}
          />

          <Table
            rowKey="id"
            columns={columns}
            dataSource={filteredUsers}
            loading={loading}
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: loading ? <Spin /> : 'No users found',
            }}
          />
        </Card>
      </div>

      <Modal
        title="Manage User Role"
        open={!!selectedUser}
        onCancel={closeRoleModal}
        onOk={handleRoleUpdate}
        confirmLoading={updating}
        okText="Update Role"
        cancelText="Cancel"
        okButtonProps={{
          disabled:
            !selectedUser ||
            selectedUser.roles[0] === selectedRole,
        }}
      >
        {selectedUser && (
          <>
            <div style={{ marginBottom: 20 }}>
              <Text strong>{selectedUser.name}</Text>
              <br />
              <Text type="secondary">{selectedUser.email}</Text>
            </div>

            <Text strong>Current Role: </Text>
            <Tag
              color={
                selectedUser.roles[0] === 'ADMIN' ? 'purple' : 'green'
              }
            >
              {selectedUser.roles[0] || 'NO ROLE'}
            </Tag>

            <div style={{ marginTop: 20 }}>
              <Text strong>Select New Role</Text>

              <Select
                style={{ width: '100%', marginTop: 8 }}
                value={selectedRole}
                onChange={(value: 'ADMIN' | 'STUDENT') =>
                  setSelectedRole(value)
                }
                options={[
                  { label: 'ADMIN', value: 'ADMIN' },
                  { label: 'STUDENT', value: 'STUDENT' },
                ]}
              />
            </div>

            {selectedRole === 'ADMIN' && (
              <Text
                type="secondary"
                style={{ display: 'block', marginTop: 12 }}
              >
                Admin users can access both Admin and Student sections.
              </Text>
            )}

            {selectedRole === 'STUDENT' && (
              <Text
                type="secondary"
                style={{ display: 'block', marginTop: 12 }}
              >
                Student users can access Student sections only.
              </Text>
            )}
          </>
        )}
      </Modal>
    </AdminLayout>
  );
}
