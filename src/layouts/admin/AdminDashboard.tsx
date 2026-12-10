
import { BookOutlined, VideoCameraOutlined, UserOutlined } from '@ant-design/icons'
import { Card, Col, Row, Typography, Button, message } from 'antd'
import AdminLayout from './AdminLayout'
import { checkAdminAccess } from '../../services/adminServices';

const { Title, Text } = Typography

export default function AdminDashboard() {
  const handleAdminCheck = async () => {
    try {
      const result = await checkAdminAccess();
      message.success(result.message);
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Admin verification failed',
      );
    }
  };
  return (
    <AdminLayout activePage="Overview">
      <div className="admin-dashboard">
        <Button type="primary" onClick={handleAdminCheck}>
          Test Admin Access
        </Button>
        <div style={{ marginBottom: 28 }}>
          <Title level={3}>Welcome to Admin Dashboard</Title>
          <Text type="secondary">
            Manage your courses, lessons and learning content from here.
          </Text>
        </div>

        <Row gutter={[20, 20]}>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <BookOutlined style={{ fontSize: 26, color: '#285c50' }} />
              <Title level={3} style={{ marginBottom: 4 }}>Courses</Title>
              <Text type="secondary">Manage your learning courses</Text>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Card>
              <VideoCameraOutlined style={{ fontSize: 26, color: '#285c50' }} />
              <Title level={3} style={{ marginBottom: 4 }}>Videos</Title>
              <Text type="secondary">Upload and manage lesson videos</Text>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Card>
              <UserOutlined style={{ fontSize: 26, color: '#285c50' }} />
              <Title level={3} style={{ marginBottom: 4 }}>Students</Title>
              <Text type="secondary">View registered students</Text>
            </Card>
          </Col>
        </Row>
      </div>
    </AdminLayout>
  )
}
