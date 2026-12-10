
import { Avatar, Card, Col, Empty, Row, Skeleton, Tag, Typography } from 'antd';
import { useAuth } from '../../context/AuthContext';
import './Profile.css';
import StudentLayout from '../../layouts/student/StudentLayout';

const { Title, Text } = Typography;

const Profile = () => {
    const { profile, profileLoading, loading } = useAuth();

    if (loading || profileLoading) {
        return (
            <div className="profile-page">
                <Skeleton active paragraph={{ rows: 5 }} />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="profile-page">
                <Empty description="Unable to load your profile" />
            </div>
        );
    }

    const initials = profile.name
        .split(' ')
        .filter(Boolean)
        .map((word) => word[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const registrationDate = new Date(profile.created_at);

    const formattedDate = registrationDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });

    return (
        <StudentLayout activePage="Profile">
            <main className="profile-content">
                <div className="profile-page">
                    {/* Page heading */}
                    <div className="profile-heading">
                        <div>
                            <Title level={3}>My profile</Title>
                            <Text type="secondary">
                                Your personal information and account details
                            </Text>
                        </div>
                    </div>

                    {/* Student information */}
                    <Card className="profile-card profile-header-card">
                        <div className="profile-header">
                            <Avatar className="profile-avatar">
                                {initials}
                            </Avatar>

                            <div className="profile-header-details">
                                <Title level={4}>{profile.name}</Title>
                                <Text type="secondary">
                                    Student account
                                </Text>
                            </div>

                            <Tag color={profile.status === 'ACTIVE' ? 'success' : 'default'}>
                                {profile.status}
                            </Tag>
                        </div>
                    </Card>

                    {/* Personal information */}
                    <Card className="profile-card">
                        <Title level={5}>Personal information</Title>

                        <Row gutter={[32, 28]}>
                            <Col xs={24} sm={12}>
                                <div className="profile-info-item">
                                    <Text className="profile-label">PHONE NUMBER</Text>
                                    <Text className="profile-value">
                                        {profile.phone || 'Not provided'}
                                    </Text>
                                </div>
                            </Col>

                            <Col xs={24} sm={12}>
                                <div className="profile-info-item">
                                    <Text className="profile-label">EMAIL ADDRESS</Text>
                                    <Text className="profile-value">
                                        {profile.email}
                                    </Text>
                                </div>
                            </Col>

                            <Col xs={24} sm={12}>
                                <div className="profile-info-item">
                                    <Text className="profile-label">ACCOUNT STATUS</Text>
                                    <Text className="profile-value">
                                        {profile.status}
                                    </Text>
                                </div>
                            </Col>

                            <Col xs={24} sm={12}>
                                <div className="profile-info-item">
                                    <Text className="profile-label">REGISTERED ON</Text>
                                    <Text className="profile-value">
                                        {formattedDate}
                                    </Text>
                                </div>
                            </Col>
                        </Row>
                    </Card>
                </div>
            </main>
        </StudentLayout>
    );
};

export default Profile;
