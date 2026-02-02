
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
    HddOutlined,
    ContainerOutlined
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';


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
    getItem('实验/产出', '/experiments', <ExperimentOutlined />),
    getItem('推理', '/inference', <RocketOutlined />),
    getItem('模型仓库', '/models', <AppstoreAddOutlined />),
    getItem('数据集', '/datasets', <DatabaseOutlined />),
    getItem('镜像仓库', '/images', <ContainerOutlined />),
    getItem('常用配置', '/configs', <SettingOutlined />),
    getItem('计算资源', '/resources', <HddOutlined />),
    getItem('AI-Proxy', '/proxy', <ApiOutlined />),
];

const MainLayout: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <Layout className="h-screen w-screen overflow-hidden flex flex-col bg-gray-50">
            {/* 1. Global Header (Fixed at top) */}
            <div className="h-16 flex-none flex items-center justify-between px-4 bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
                <div className="flex items-center gap-4">
                    {/* Logo Area */}
                    <div className="flex items-center gap-2 w-[200px]">
                        <RocketOutlined className="text-2xl text-tech-blue" />
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                            AI Nexus
                        </span>
                    </div>

                    {/* Collapse Trigger */}
                    <div
                        className="text-lg cursor-pointer hover:text-tech-blue transition-colors p-2 rounded-md hover:bg-gray-100"
                        onClick={() => setCollapsed(!collapsed)}
                    >
                        {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-500">Welcome, SanMu</div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-tech-blue to-tech-purple flex items-center justify-center text-white font-bold text-xs ring-2 ring-white shadow-lg">
                        SM
                    </div>
                </div>
            </div>

            {/* 2. Main Body (Sidebar + Content) */}
            <Layout className="flex-1 flex overflow-hidden bg-transparent">
                {/* Sidebar */}
                <Sider
                    trigger={null}
                    collapsible
                    collapsed={collapsed}
                    width={220}
                    className="!bg-white !border-r !border-gray-200 overflow-y-auto custom-scrollbar flex-none"
                    theme="light"
                >
                    <Menu
                        mode="inline"
                        defaultSelectedKeys={['/development']}
                        selectedKeys={[location.pathname]}
                        items={items}
                        onClick={({ key }) => navigate(key.toString())}
                        className="border-none !bg-transparent py-2"
                    />
                </Sider>

                {/* Main Content Area (Scrollable) */}
                <Content className="flex-1 overflow-y-auto bg-transparent p-0 relative" id="main-content-scroll">
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
};

export default MainLayout;
