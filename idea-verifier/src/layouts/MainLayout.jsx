import React, { useState } from 'react';
import { Layout, Menu, theme, Avatar, Dropdown, Space, Typography, Breadcrumb, Button } from 'antd';
import {
    PieChartOutlined,
    PlusCircleOutlined,
    DatabaseOutlined,
    BellOutlined,
    SearchOutlined,
    UserOutlined,
    LogoutOutlined,
    SettingOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const { Header, Content, Footer, Sider } = Layout;
const { Title, Text } = Typography;

function getItem(label, key, icon, children) {
    return {
        key,
        icon,
        children,
        label,
    };
}

const items = [
    getItem('概览', '/', <PieChartOutlined />),
    getItem('新建服务', '/create-service', <PlusCircleOutlined />),
    getItem('资源管理', 'sub1', <DatabaseOutlined />, [
        getItem('模型库', '/lib/models'),
        getItem('数据集', '/lib/datasets'),
        getItem('镜像列表', '/resources/images'),
    ]),
];

const MainLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const {
        token: { colorBgContainer, colorPrimary },
    } = theme.useToken();
    const navigate = useNavigate();
    const location = useLocation();
    console.log('MainLayout location:', location);

    const onClick = (e) => {
        navigate(e.key);
    };

    const userMenu = [
        { key: '1', label: '个人中心', icon: <UserOutlined /> },
        { key: '2', label: '系统设置', icon: <SettingOutlined /> },
        { type: 'divider' },
        { key: '3', label: '退出登录', icon: <LogoutOutlined />, danger: true },
    ];

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return '概览';
        if (path === '/create-service') return '新建服务';
        if (path.includes('/resources/models')) return '模型库';
        if (path.includes('/resources/datasets')) return '数据集';
        if (path.includes('/resources/images')) return '镜像列表';
        return 'Idea Verifier';
    };

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                theme="light"
                width={240}
                style={{
                    boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
                    zIndex: 10
                }}
            >
                <div style={{
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderBottom: '1px solid #f0f0f0'
                }}>
                    <div style={{
                        width: 32,
                        height: 32,
                        background: colorPrimary,
                        borderRadius: 6,
                        marginRight: collapsed ? 0 : 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 'bold'
                    }}>
                        IV
                    </div>
                    {!collapsed && (
                        <Text strong style={{ fontSize: 18 }}>Idea Verifier</Text>
                    )}
                </div>
                <Menu
                    theme="light"
                    defaultSelectedKeys={[location.pathname]}
                    mode="inline"
                    items={items}
                    onClick={onClick}
                    selectedKeys={[location.pathname]}
                    style={{ borderRight: 0, padding: '16px 0' }}
                />
            </Sider>
            <Layout>
                <Header
                    style={{
                        padding: '0 24px',
                        background: colorBgContainer,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: '0 1px 4px rgba(0,21,41,.08)',
                        zIndex: 9,
                        height: 64
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{
                                fontSize: '16px',
                                width: 64,
                                height: 64,
                                marginRight: 16
                            }}
                        />
                        <Breadcrumb
                            items={[
                                { title: '首页' },
                                { title: getPageTitle() }
                            ]}
                        />
                    </div>
                    <Space size="large">
                        <Button type="text" icon={<SearchOutlined />} />
                        <Button type="text" icon={<BellOutlined />} />
                        <Dropdown menu={{ items: userMenu }} placement="bottomRight">
                            <Space style={{ cursor: 'pointer', padding: '0 8px', borderRadius: 6 }} className="user-dropdown">
                                <Avatar style={{ backgroundColor: colorPrimary }} icon={<UserOutlined />} />
                                <Text>管理员</Text>
                            </Space>
                        </Dropdown>
                    </Space>
                </Header>
                <Content
                    style={{
                        margin: '24px',
                        minHeight: 280,
                    }}
                >
                    <Outlet />
                </Content>
                <Footer
                    style={{
                        textAlign: 'center',
                        color: '#8c8c8c'
                    }}
                >
                    Idea Verifier ©{new Date().getFullYear()} 由 Antigravity 构建
                </Footer>
            </Layout>
        </Layout>
    );
};

export default MainLayout;
