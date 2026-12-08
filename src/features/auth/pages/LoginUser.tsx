
import { Button, Checkbox, Form, Input, message } from 'antd';
import {
  MailOutlined,
  ArrowRightOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { supabase } from '../../../lib/supabase';
import AuthLayout from '../components/AuthLayout';
import { useNavigate } from 'react-router-dom';
import { getMyProfile } from '../../../services/userServices';

interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

const LoginUser = () => {
  const [form] = Form.useForm<LoginForm>();
  const [userLoggingIn, setUserLoggingIn] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (values: LoginForm) => {
    try {
      setUserLoggingIn(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        message.error(error.message);
        return;
      }

      // getting user profile if exists else creating new one
      try {
        const profile = await getMyProfile();

        console.log('PostgreSQL User Profile:', profile);
      } catch (error) {
        console.error('Profile API Error:', error);
      }

      if (data.session) {
        message.success('Welcome back to Speak Up!');
        navigate('/student/dashboard', { replace: true });
      }

    } catch (error) {
      message.error('Something went wrong during login.');
    } finally {
      setUserLoggingIn(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Login to continue your speaking journey."
      activeTab="login"
      footer={
        <>
          Don't have an account? <Link to="/register">Register</Link>
        </>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleLogin}
        initialValues={{ rememberMe: true }}
        className="auth-register-form login-form"
      >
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
          label="Password"
          name="password"
          rules={[
            { required: true, message: 'Please enter your password' },
          ]}
        >
          <Input.Password
            size="large"
            prefix={<LockOutlined />}
            placeholder="Enter your password"
          />
        </Form.Item>

        <div className="login-options">
          <Form.Item
            name="rememberMe"
            valuePropName="checked"
            noStyle
          >
            <Checkbox>Remember me</Checkbox>
          </Form.Item>

          <Link to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <Form.Item className="auth-submit-item">
          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            className="auth-submit-button"
            loading={userLoggingIn}
          >
            Login
            <ArrowRightOutlined />
          </Button>
        </Form.Item>
      </Form>
    </AuthLayout>


  );
};

export default LoginUser;
