import { useState } from 'react';
import { Card, Form, Input, Button, Typography, message, Space, Divider, Tag } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { api, type AuthUser } from '../services/api';

const { Title, Text } = Typography;

interface Props {
  onLogin: (user: AuthUser, token: string) => void;
}

const DEMO_ACCOUNTS = [
  { email: 'admin@warehouse.ru', password: 'admin123', label: 'Администратор', color: 'red' },
  { email: 'store@warehouse.ru', password: 'store123', label: 'Кладовщик', color: 'blue' },
  { email: 'purchase@warehouse.ru', password: 'purchase123', label: 'Закупщик', color: 'green' },
];

export default function LoginPage({ onLogin }: Props) {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', values);
      const { accessToken, user } = response.data;

      localStorage.setItem('token', accessToken);
      localStorage.setItem('user', JSON.stringify(user));

      message.success(`Добро пожаловать, ${user.fullName}!`);
      onLogin(user, accessToken);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Не удалось войти в систему';
      message.error(`❌ ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    form.setFieldsValue({ email, password });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f0f2f5',
        padding: 20,
        boxSizing: 'border-box',
      }}
    >
      <Card variant="borderless" style={{ width: 420, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <Space direction="vertical" size="small" style={{ width: '100%', textAlign: 'center', marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0 }}>📦 Складская система</Title>
          <Text type="secondary">Вход в систему учёта остатков и заявок</Text>
        </Space>

        <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Введите email' },
              { type: 'email', message: 'Некорректный email' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="admin@warehouse.ru" />
          </Form.Item>

          <Form.Item name="password" label="Пароль" rules={[{ required: true, message: 'Введите пароль' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="••••••••" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block loading={loading} icon={<LoginOutlined />}>
              Войти
            </Button>
          </Form.Item>
        </Form>

        <Divider plain style={{ fontSize: 12, color: '#999' }}>
          Тестовые аккаунты 
        </Divider>

        <Space direction="vertical" style={{ width: '100%' }}>
          {DEMO_ACCOUNTS.map((acc) => (
            <Button
              key={acc.email}
              block
              onClick={() => fillDemo(acc.email, acc.password)}
              style={{ textAlign: 'left' }}
            >
              <Tag color={acc.color}>{acc.label}</Tag>
              <Text type="secondary" style={{ fontSize: 12 }}>{acc.email}</Text>
            </Button>
          ))}
        </Space>
      </Card>
    </div>
  );
}