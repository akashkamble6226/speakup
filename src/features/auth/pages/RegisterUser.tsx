
import { Button, Col, Form, Input, message, Row } from 'antd';
import {
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    ArrowRightOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';

import { supabase } from '../../../lib/supabase';
import { useState } from 'react';
import AuthLayout from '../components/AuthLayout';

import { useNavigate } from 'react-router-dom';


console.log('Supabase client:', supabase);

interface RegisterUserForm {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
}

const RegisterUser = () => {
    const [form] = Form.useForm<RegisterUserForm>();
    const [userCreating, setUserCreating] = useState(false);
    const navigate = useNavigate();


    const handleRegister = async (values: RegisterUserForm) => {
        try {
            setUserCreating(true);
            const { data, error } = await supabase.auth.signUp({
                email: values.email,
                password: values.password,
                options: {
                    data: {
                        name: values.name,
                        phone: values.phone,
                    },
                },
            });

            if (error) {
                message.error(error.message);
                return;
            }

            if (data.session) {
                message.success('Registration successful! Welcome to Speak Up.');
                navigate('/student/dashboard', { replace: true });
            } else {
                message.success(
                    'Registration successful! Please check your email to verify your account.'
                );
                navigate('/login', { replace: true });
            }

        } catch (error) {
            console.log("In catch error occured while creating user", error);
            message.error('Something went wrong during registration.');
        } finally {
            setUserCreating(false);
        }
    };

    return (
        <AuthLayout
            title="Create account"
            description="Start your speaking journey with us."
            activeTab="register"
            footer={
                <>
                    Already a member? <Link to="/login">Login</Link>
                </>
            }
        >
            <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                onFinish={handleRegister}
                className="auth-register-form"
            >
                <Form.Item
                    label="Full name"
                    name="name"
                    rules={[
                        { required: true, message: 'Please enter your name' },
                        { max: 100, message: 'Maximum 100 characters allowed' },
                    ]}
                >
                    <Input
                        size="large"
                        prefix={<UserOutlined />}
                        placeholder="Your name"
                    />
                </Form.Item>

                <Form.Item
                    label="Email address"
                    name="email"
                    rules={[
                        { required: true, message: 'Please enter your email' },
                        { type: 'email', message: 'Enter a valid email address' },
                    ]}
                >
                    <Input
                        size="large"
                        prefix={<MailOutlined />}
                        placeholder="you@example.com"
                    />
                </Form.Item>

                <Form.Item
                    label="Phone number"
                    name="phone"
                    rules={[
                        { required: true, message: 'Please enter your phone number' },
                        {
                            pattern: /^\d{10}$/,
                            message: 'Phone number must contain exactly 10 digits',
                        },
                    ]}
                >
                    <Input
                        size="large"
                        prefix={<PhoneOutlined />}
                        placeholder="Enter 10-digit phone number"
                        maxLength={10}
                        inputMode="numeric"
                    />
                </Form.Item>

                <Row gutter={12}>
                    <Col xs={24} sm={12}>
                        <Form.Item
                            label="Password"
                            name="password"
                            rules={[
                                { required: true, message: 'Enter a password' },
                                { min: 8, message: 'Minimum 8 characters required' },
                            ]}
                        >
                            <Input.Password
                                size="large"
                                placeholder="Password"
                            />
                        </Form.Item>
                    </Col>

                    <Col xs={24} sm={12}>
                        <Form.Item
                            label="Confirm"
                            name="confirmPassword"
                            dependencies={['password']}
                            rules={[
                                { required: true, message: 'Confirm your password' },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (
                                            !value ||
                                            getFieldValue('password') === value
                                        ) {
                                            return Promise.resolve();
                                        }

                                        return Promise.reject(
                                            new Error('Passwords do not match'),
                                        );
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                size="large"
                                placeholder="Confirm password"
                            />
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item className="auth-submit-item">
                    <Button
                        type="primary"
                        htmlType="submit"
                        block
                        size="large"
                        className="auth-submit-button"
                        loading={userCreating}
                        disabled={userCreating}
                    >

                        Create account
                        <ArrowRightOutlined />


                    </Button>
                </Form.Item>
            </Form>

        </AuthLayout>
    );
};

export default RegisterUser;
