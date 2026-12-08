
import type { ReactNode } from 'react';
import { Typography } from 'antd';
import {
    AudioOutlined,
    MessageOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import './AuthLayout.css';

const { Title, Text } = Typography;

type AuthTab = 'register' | 'login';

interface AuthLayoutProps {
    title: string;
    description: string;
    children: ReactNode;
    footer?: ReactNode;
    activeTab?: AuthTab;
    brandTitle?: string;
    brandDescription?: string;
    messageTitle?: string;
    messageDescription?: string;
}

const AuthLayout = ({
    title,
    description,
    children,
    footer,
    activeTab,
    brandTitle = 'Your voice. Your journey.',
    brandDescription = 'Small steps today. Confident conversations tomorrow.',
    messageTitle = 'Speak with confidence.',
    messageDescription = 'Learn at your own pace and find your voice, one level at a time.',
}: AuthLayoutProps) => {
    return (
        <div className="auth-page">
            <div className="auth-container">

                {/* Shared branding panel */}
                <section className="auth-brand-panel">
                    <div className="brand-logo">
                        <div className="brand-icon">
                            <AudioOutlined />
                        </div>
                        <span>Speak Up</span>
                    </div>

                    <div className="brand-heading">
                        <Title>{brandTitle}</Title>
                        <Text>{brandDescription}</Text>
                    </div>

                    <div className="brand-message">
                        <MessageOutlined className="message-icon" />
                        <Title level={3}>{messageTitle}</Title>
                        <Text>{messageDescription}</Text>
                    </div>

                    <div className="brand-footer">
                        SPEAK UP · LEARN · GROW
                    </div>
                </section>

                {/* Shared form panel */}
                <section className="auth-form-panel">
                    <div className="auth-form-content">

                        <div className="auth-heading">
                            <Title level={2}>{title}</Title>
                            <Text type="secondary">{description}</Text>
                        </div>

                        {activeTab && (
                            <div className="auth-tabs">
                                <Link
                                    to="/register"
                                    className={`auth-tab ${
                                        activeTab === 'register' ? 'active' : ''
                                    }`}
                                >
                                    Register
                                </Link>

                                <Link
                                    to="/login"
                                    className={`auth-tab ${
                                        activeTab === 'login' ? 'active' : ''
                                    }`}
                                >
                                    Login
                                </Link>
                            </div>
                        )}

                        {children}

                        {footer && (
                            <div className="auth-bottom-text">
                                {footer}
                            </div>
                        )}

                    </div>
                </section>

            </div>
        </div>
    );
};

export default AuthLayout;
