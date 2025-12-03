import React from 'react';
import { Card, Tag, Typography, Space, Tooltip } from 'antd';
import {
    DownloadOutlined,
    HeartOutlined,
    ClockCircleOutlined,
    UserOutlined
} from '@ant-design/icons';

const { Meta } = Card;
const { Text, Title } = Typography;

const ResourceCard = ({ resource, type }) => {
    const {
        name,
        author,
        description,
        tags,
        downloads,
        likes,
        updatedAt,
        tasks
    } = resource;

    return (
        <Card
            hoverable
            style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '12px',
                border: '1px solid #f0f0f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}
            bodyStyle={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                padding: '20px'
            }}
        >
            <div style={{ marginBottom: '12px' }}>
                <Space align="center" style={{ marginBottom: '8px' }}>
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                        {type === 'Models' ? '模型' : '数据集'}
                    </Text>
                    <Text type="secondary">•</Text>
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                        <UserOutlined style={{ marginRight: '4px' }} />
                        {author}
                    </Text>
                </Space>
                <Title level={5} style={{ margin: '0 0 8px 0', fontSize: '16px' }}>
                    {name}
                </Title>
            </div>

            <Text
                type="secondary"
                style={{
                    fontSize: '14px',
                    marginBottom: '16px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    flex: 1
                }}
            >
                {description}
            </Text>

            <div style={{ marginTop: 'auto' }}>
                <div style={{ marginBottom: '16px' }}>
                    <Space size={[0, 8]} wrap>
                        {tasks && tasks.map(task => (
                            <Tag
                                key={task}
                                color="blue"
                                style={{
                                    borderRadius: '10px',
                                    border: 'none',
                                    background: '#e6f7ff',
                                    color: '#096dd9'
                                }}
                            >
                                {task}
                            </Tag>
                        ))}
                        {tags && tags.slice(0, 2).map(tag => (
                            <Tag key={tag} style={{ borderRadius: '10px' }}>
                                {tag}
                            </Tag>
                        ))}
                    </Space>
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid #f0f0f0',
                    paddingTop: '12px',
                    color: '#8c8c8c',
                    fontSize: '13px'
                }}>
                    <Space size="large">
                        <Tooltip title="下载量">
                            <Space size={4}>
                                <DownloadOutlined />
                                {downloads}
                            </Space>
                        </Tooltip>
                        <Tooltip title="点赞数">
                            <Space size={4}>
                                <HeartOutlined />
                                {likes}
                            </Space>
                        </Tooltip>
                    </Space>
                    <Tooltip title="最后更新">
                        <Space size={4}>
                            <ClockCircleOutlined />
                            {updatedAt}
                        </Space>
                    </Tooltip>
                </div>
            </div>
        </Card>
    );
};

export default ResourceCard;
