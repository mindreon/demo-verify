
import React, { useState } from 'react';
import { Layout, Menu } from 'antd';
import {
    CodeOutlined,
    ExperimentOutlined,
    RocketOutlined,
    ApiOutlined,
    AppstoreAddOutlined,
    DatabaseOutlined,
    MenuUnfoldOutlined,
    MenuFoldOutlined,
    SettingOutlined,
    HddOutlined
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import clsx from 'clsx';

const { Sider, Content } = Layout;

type MenuItem = Required<React.ComponentProps<typeof Menu>>['items'][number];

function getItem(
    label: React.ReactNode,
    key: React.Key,
    icon?: React.ReactNode,
    children?: MenuItem[],
): MenuItem {
    return {
        key,
        icon,
        children,
        label,
    } as MenuItem;
}

const items: MenuItem[] = [
    getItem('开发环境', '/development', <CodeOutlined />),
    getItem('训练', '/training', <ExperimentOutlined />),
    getItem('微调', '/finetune', <ExperimentOutlined />),
    getItem('评估', '/evaluation', <ExperimentOutlined />),
    getItem('推理', '/inference', <RocketOutlined />),
    getItem('模型仓库', '/models', <AppstoreAddOutlined />),
    getItem('数据集', '/datasets', <DatabaseOutlined />),
    getItem('常用配置', '/configs', <SettingOutlined />),
    getItem('计算资源', '/resources', <HddOutlined />),
    getItem('AI-Proxy', '/proxy', <ApiOutlined />),
];

const MainLayout: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <Layout className="min-h-screen bg-transparent">
            {/* Glassmorphic Sidebar */}
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                width={260}
                className="!bg-white/70 !backdrop-blur-md !border-r !border-white/20 shadow-sm fixed left-0 top-0 bottom-0 z-50"
                style={{ background: 'rgba(255,255,255,0.7)' }} // Fallback/Overwrite
            >
                <div className="h-16 flex items-center justify-center border-b border-gray-100/50">
                    <span className={clsx("text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple transition-all duration-300", collapsed ? "scale-0 w-0" : "scale-100")}>
                        AI Nexus
                    </span>
                    {collapsed && <RocketOutlined className="text-xl text-tech-blue" />}
                </div>
                <Menu
                    mode="inline"
                    defaultSelectedKeys={['/development']}
                    selectedKeys={[location.pathname]}
                    items={items}
                    onClick={({ key }) => navigate(key.toString())}
                    className="!bg-transparent border-none mt-4 px-2"
                    style={{ background: 'transparent' }}
                />
            </Sider>

            {/* Main Content Area */}
            <Layout className={clsx("transition-all duration-300 bg-transparent flex flex-col overflow-x-hidden", collapsed ? "ml-[80px] max-w-[calc(100vw-80px)]" : "ml-[260px] max-w-[calc(100vw-260px)]")}>
                {/* Transparent Header */}
                <div className="h-16 sticky top-0 z-40 px-6 flex items-center justify-between bg-white/50 backdrop-blur-sm border-b border-gray-100/30">
                    <div className="text-lg cursor-pointer hover:text-tech-blue transition-colors" onClick={() => setCollapsed(!collapsed)}>
                        {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-500">Welcome, SanMu</div>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-tech-blue to-tech-purple flex items-center justify-center text-white font-bold text-xs ring-2 ring-white shadow-lg">
                            SM
                        </div>
                    </div>
                </div>

                <Content className="p-0 overflow-y-auto">
                    {/* Breadcrumb could go here if needed, or inside pages */}
                    <div className="min-h-[calc(100vh-64px)] w-full">
                        <Outlet />
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};

export default MainLayout;
