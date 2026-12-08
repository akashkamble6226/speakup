import { Button, Form, Input, message } from 'antd';
import { supabase } from '../../../lib/supabase';
import { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import { Link } from 'react-router-dom';

interface ForgotPasswordForm {
    email: string;
}

const ForgotPassword = () => {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (values: ForgotPasswordForm) => {
        try {
            setLoading(true);

            const { error } = await supabase.auth.resetPasswordForEmail(
                values.email.trim(),
                {
                    redirectTo: `${window.location.origin}/reset-password`,
                }
            );

            if (error) {
                message.error(error.message);
                return;
            }

            message.success(
                'If an account exists for this email, you will receive a password reset link.'
            );
        } catch {
            message.error('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Forgot password?"
            description="Enter your registered email to receive a reset link."
            footer={<Link to="/login">← Back to Login</Link>}
            
        >

            <Form
                layout="vertical"
                onFinish={handleSubmit}
                autoComplete="off"
                className="auth-register-form forgot-password-form"
            >
                <Form.Item
                    label="Email address"
                    name="email"
                    rules={[
                        { required: true, message: 'Please enter your email' },
                        { type: 'email', message: 'Enter a valid email' },
                    ]}
                >
                    <Input placeholder="Enter your email" size="large" />
                </Form.Item>

                <Form.Item>
                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        block
                        size="large"
                        className="auth-submit-button"
                    >
                        Send Reset Link
                    </Button>
                </Form.Item>
            </Form>
        </AuthLayout>
    );
};

export default ForgotPassword;