import { useState, useEffect } from 'react';
import {
  Button, Card, message, Typography, Space, Table, Tag, Tabs,
  Modal, Form, Input, InputNumber, Avatar, Dropdown,
} from 'antd';
import {
  ThunderboltOutlined, ReloadOutlined, PlusOutlined,
  MinusOutlined, ExclamationCircleOutlined, UserOutlined, LogoutOutlined,
} from '@ant-design/icons';
import { api, ROLE_LABELS, type AuthUser } from './services/api';
import LoginPage from './pages/LoginPage';

const { Title, Text } = Typography;

function App() {
  // --- Авторизация ---
  const [user, setUser] = useState<AuthUser | null>(null);

  // --- Заявки ---
  const [requests, setRequests] = useState<any[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [autoLoading, setAutoLoading] = useState(false);

  // --- Товары ---
  const [products, setProducts] = useState<any[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);

  // --- Модальное окно движений ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [movementType, setMovementType] = useState<'in' | 'out'>('in');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [form] = Form.useForm();

  // Проверяем сохранённую сессию при загрузке
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Загружаем данные только после входа
  useEffect(() => {
    if (user) {
      fetchProducts();
      fetchRequests();
    }
  }, [user]);

  const handleLogin = (loggedUser: AuthUser) => setUser(loggedUser);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setProducts([]);
    setRequests([]);
    message.info('Вы вышли из системы');
  };

  const fetchRequests = async () => {
    setTableLoading(true);
    try {
      const response = await api.get('/purchase-requests');
      setRequests(response.data);
    } catch {
      message.error('Не удалось загрузить список заявок');
    } finally {
      setTableLoading(false);
    }
  };

  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch {
      message.error('Не удалось загрузить список товаров');
    } finally {
      setProductsLoading(false);
    }
  };

  const handleAutoGenerate = async () => {
    setAutoLoading(true);
    try {
      await api.post('/purchase-requests/auto-generate');
      message.success('✅ Заявки успешно сформированы!');
      fetchRequests();
    } catch {
      message.error('❌ Ошибка при формировании заявок');
    } finally {
      setAutoLoading(false);
    }
  };

  const openMovementModal = (product: any, type: 'in' | 'out') => {
    setSelectedProduct(product);
    setMovementType(type);
    form.resetFields();
    form.setFieldsValue({ quantity: 1, comment: '' });
    setIsModalOpen(true);
  };

  const handleMovementSubmit = async (values: any) => {
    try {
      await api.post('/stock-movements', {
        productId: selectedProduct.id,
        type: movementType,
        quantity: values.quantity,
        comment: values.comment || `Операция ${movementType === 'in' ? 'прихода' : 'расхода'}`,
      });
      message.success(`✅ Товар успешно ${movementType === 'in' ? 'оприходован' : 'списан'}!`);
      setIsModalOpen(false);
      fetchProducts();
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Ошибка при проведении операции';
      message.error(`❌ ${errorMsg}`);
    }
  };

  // --- Если не вошёл — показываем логин ---
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const canSeeProducts = user.role === 'admin' || user.role === 'storekeeper';
  const canSeeRequests = user.role === 'admin' || user.role === 'purchaser';
  const canMoveStock = user.role === 'admin' || user.role === 'storekeeper';

  const requestsColumns = [
    { title: 'Название товара', dataIndex: ['product', 'name'], key: 'productName', render: (name: string) => <Text strong>{name}</Text> },
    { title: 'Артикул', dataIndex: ['product', 'sku'], key: 'productSku' },
    { title: 'Количество', dataIndex: 'quantity', key: 'quantity', align: 'center' as const, render: (qty: number) => <Text strong>{qty} шт.</Text> },
    {
      title: 'Статус', dataIndex: 'status', key: 'status', align: 'center' as const,
      render: (status: string) => {
        const colors: Record<string, string> = { new: 'blue', ordered: 'cyan', received: 'green', cancelled: 'red' };
        const labels: Record<string, string> = { new: 'Новая', ordered: 'Заказана', received: 'Получена', cancelled: 'Отменена' };
        return <Tag color={colors[status] || 'default'}>{labels[status] || status}</Tag>;
      },
    },
    { title: 'Авто', dataIndex: 'isAuto', key: 'isAuto', align: 'center' as const, render: (isAuto: boolean) => (isAuto ? <Tag color="green">Да</Tag> : <Tag color="orange">Вручную</Tag>) },
    { title: 'Дата', dataIndex: 'createdAt', key: 'createdAt', render: (date: string) => new Date(date).toLocaleString('ru-RU') },
  ];

  const productsColumns: any[] = [
    { title: 'Название', dataIndex: 'name', key: 'name', render: (name: string) => <Text strong>{name}</Text> },
    { title: 'Артикул', dataIndex: 'sku', key: 'sku' },
    {
      title: 'Остаток', dataIndex: 'quantity', key: 'quantity', align: 'center' as const,
      render: (qty: number, record: any) => (
        <Tag color={qty < record.min_stock ? 'red' : 'green'} style={{ fontSize: 14, padding: '4px 8px' }}>
          {qty < record.min_stock && <ExclamationCircleOutlined />} {qty} шт.
        </Tag>
      ),
    },
    { title: 'Мин.', dataIndex: 'min_stock', key: 'min_stock', align: 'center' as const },
    { title: 'Макс.', dataIndex: 'max_stock', key: 'max_stock', align: 'center' as const },
    { title: 'Поставщик', dataIndex: 'supplier', key: 'supplier' },
  ];

  if (canMoveStock) {
    productsColumns.push({
      title: 'Действия', key: 'actions', align: 'center' as const,
      render: (_: any, record: any) => (
        <Space>
          <Button type="primary" ghost size="small" icon={<PlusOutlined />} onClick={() => openMovementModal(record, 'in')}>
            Приход
          </Button>
          <Button danger size="small" icon={<MinusOutlined />} onClick={() => openMovementModal(record, 'out')}>
            Расход
          </Button>
        </Space>
      ),
    });
  }

  const tabItems: any[] = [];

  if (canSeeProducts) {
    tabItems.push({
      key: 'products',
      label: '📦 Товары на складе',
      children: (
        <Card variant="borderless" style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0 }}>Список товаров</Title>
            <Button icon={<ReloadOutlined />} onClick={fetchProducts} loading={productsLoading}>Обновить</Button>
          </Space>
          <Table
            columns={productsColumns}
            dataSource={products}
            rowKey="id"
            loading={productsLoading}
            pagination={{ pageSize: 10 }}
            size="middle"
            scroll={{ x: 'max-content' }}
          />
        </Card>
      ),
    });
  }

  if (canSeeRequests) {
    tabItems.push({
      key: 'requests',
      label: '🤖 Автозаявки на закупку',
      children: (
        <Card variant="borderless" style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <Title level={5}>Автоматическое формирование заявок</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
            Система проверит все товары. Если остаток меньше min_stock, будет создана заявка до уровня max_stock.
          </Text>
          <Space style={{ width: '100%', marginBottom: 24 }}>
            <Button type="primary" size="large" icon={<ThunderboltOutlined />} loading={autoLoading} onClick={handleAutoGenerate}>
              {autoLoading ? 'Анализируем...' : '🚀 Сформировать заявки'}
            </Button>
            <Button size="large" icon={<ReloadOutlined />} onClick={fetchRequests} loading={tableLoading}>
              Обновить список
            </Button>
          </Space>
          <Table
            columns={requestsColumns}
            dataSource={requests}
            rowKey="id"
            loading={tableLoading}
            pagination={{ pageSize: 5 }}
            size="middle"
            scroll={{ x: 'max-content' }}
          />
        </Card>
      ),
    });
  }

  const roleColors: Record<string, string> = { admin: 'red', storekeeper: 'blue', purchaser: 'green' };

  return (
    <div style={{
      padding: '40px 20px',
      width: '100%',
      maxWidth: 1200,
      margin: '0 auto',
      backgroundColor: '#f0f2f5',
      minHeight: '100vh',
      boxSizing: 'border-box',
    }}>
      <Card
        variant="borderless"
        title={
          <Space>
            <ThunderboltOutlined style={{ color: '#1890ff' }} />
            <span>Панель управления складом</span>
          </Space>
        }
        extra={
          <Dropdown
            menu={{
              items: [
                { key: 'logout', icon: <LogoutOutlined />, label: 'Выйти', onClick: handleLogout },
              ],
            }}
            placement="bottomRight"
          >
            <Space style={{ cursor: 'pointer' }}>
              <Avatar size="small" icon={<UserOutlined />} />
              <Text strong>{user.fullName}</Text>
              <Tag color={roleColors[user.role]}>{ROLE_LABELS[user.role]}</Tag>
            </Space>
          </Dropdown>
        }
        style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '100%' }}
      >
        <Tabs defaultActiveKey={tabItems[0]?.key} items={tabItems} size="large" style={{ width: '100%' }} />
      </Card>

      <Modal
        title={`${movementType === 'in' ? '📥 Приход' : '📤 Расход'} товара: ${selectedProduct?.name}`}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleMovementSubmit} style={{ marginTop: 20 }}>
          <Form.Item
            name="quantity"
            label="Количество"
            rules={[{ required: true, message: 'Введите количество' }, { type: 'number', min: 1, message: 'Минимум 1' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="Например: 10" />
          </Form.Item>
          <Form.Item name="comment" label="Комментарий (номер накладной, причина)">
            <Input placeholder="Например: Приёмка по накладной №123" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsModalOpen(false)}>Отмена</Button>
              <Button type="primary" htmlType="submit">
                {movementType === 'in' ? 'Оприходовать' : 'Списать'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default App;