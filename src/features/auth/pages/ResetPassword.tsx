
import { useEffect, useState } from 'react';
import { Alert, Button, Form, Input, message, Spin } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';

import AuthLayout from '../components/AuthLayout';
import { supabase } from '../../../lib/supabase';

interface ResetPasswordForm {
    password: string;
    confirmPassword: string;
}

const ResetPassword = () => {
    const [form] = Form.useForm<ResetPasswordForm>();

    const [loading, setLoading] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true);
    const [hasSession, setHasSession] = useState(false);
    const [passwordUpdated, setPasswordUpdated] = useState(false);
    const navigate = useNavigate();

    // Check whether Supabase established a recovery session
    useEffect(() => {
        let mounted = true;

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (mounted) {
                setHasSession(!!session);
                setCheckingSession(false);
            }
        });

        supabase.auth.getSession().then(({ data, error }) => {
            if (!mounted) return;

            setHasSession(!error && !!data.session);
            setCheckingSession(false);
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    const handleResetPassword = async (values: ResetPasswordForm) => {
        try {
            setLoading(true);

            const { error } = await supabase.auth.updateUser({
                password: values.password,
            });

            if (error) {
                message.error(error.message);
                return;
            }

            setPasswordUpdated(true);
            message.success('Your password has been updated successfully!');
            navigate('/login', { replace: true });
        } catch {
            message.error('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title={
                passwordUpdated
                    ? 'Password updated!'
                    : 'Create a new password'
            }
            description={
                passwordUpdated
                    ? 'Your Speak Up account password has been changed.'
                    : 'Choose a strong password to secure your account.'
            }
            footer={
                <Link to="/login">
                    Back to Login
                </Link>
            }
        >
            {checkingSession ? (
                <div className="reset-password-status">
                    <Spin size="large" />
                    <p>Verifying your password reset link...</p>
                </div>
            ) : passwordUpdated ? (
                <Alert
                    type="success"
                    showIcon
                    message="Password changed successfully"
                    description="You can now use your new password to log in to Speak Up."
                />
            ) : !hasSession ? (
                <Alert
                    type="warning"
                    showIcon
                    message="Invalid or expired reset link"
                    description={
                        <>
                            Your password reset link may have expired.
                            Please request a new one from the{' '}
                            <Link to="/forgot-password">
                                Forgot Password page
                            </Link>.
                        </>
                    }
                />
            ) : (
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleResetPassword}
                    autoComplete="off"
                    className="auth-register-form reset-password-form"
                >
                    <Form.Item
                        label="New Password"
                        name="password"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter your new password',
                            },
                            {
                                min: 8,
                                message: 'Password must contain at least 8 characters',
                            },
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Enter new password"
                            size="large"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Confirm New Password"
                        name="confirmPassword"
                        dependencies={['password']}
                        rules={[
                            {
                                required: true,
                                message: 'Please confirm your password',
                            },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (
                                        !value ||
                                        getFieldValue('password') === value
                                    ) {
                                        return Promise.resolve();
                                    }

                                    return Promise.reject(
                                        new Error('Passwords do not match')
                                    );
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Confirm new password"
                            size="large"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            size="large"
                            loading={loading}
                            className="auth-submit-button"
                        >
                            Update Password
                        </Button>
                    </Form.Item>
                </Form>
            )}
        </AuthLayout>
    );
};

export default ResetPassword;
