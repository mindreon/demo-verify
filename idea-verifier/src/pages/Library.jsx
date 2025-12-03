import React, { useState, useMemo } from 'react';
import { Layout, Typography, Input, Row, Col, Empty, Space, Button } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import ResourceCard from '../components/ResourceCard';
import FilterSidebar from '../components/FilterSidebar';
import { models, datasets } from '../data/mock';

const { Content, Sider } = Layout;
const { Title, Text } = Typography;

const Library = ({ type }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilters, setSelectedFilters] = useState({});

    const resources = type === 'Models' ? models : datasets;

    // Extract available filters dynamically from data
    const filters = useMemo(() => {
        const allTasks = new Set();
        const allLibraries = new Set();
        const allTags = new Set();

        resources.forEach(r => {
            if (r.tasks) r.tasks.forEach(t => allTasks.add(t));
            if (r.libraries) r.libraries.forEach(l => allLibraries.add(l));
            if (r.tags) r.tags.forEach(t => allTags.add(t));
        });

        const filterOptions = {};
        if (allTasks.size > 0) filterOptions.tasks = Array.from(allTasks).sort();
        if (allLibraries.size > 0) filterOptions.libraries = Array.from(allLibraries).sort();
        if (allTags.size > 0) filterOptions.tags = Array.from(allTags).sort();

        return filterOptions;
    }, [resources]);

    // Filter resources
    const filteredResources = useMemo(() => {
        return resources.filter(resource => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesSearch =
                    resource.name.toLowerCase().includes(query) ||
                    resource.description?.toLowerCase().includes(query) ||
                    resource.author?.toLowerCase().includes(query);

                if (!matchesSearch) return false;
            }

            // Category filters
            for (const [category, selectedValues] of Object.entries(selectedFilters)) {
                if (selectedValues.length === 0) continue;

                const resourceValues = resource[category];
                if (!resourceValues) return false;

                // Check if resource has at least one of the selected values for this category
                const hasMatch = selectedValues.some(val => resourceValues.includes(val));
                if (!hasMatch) return false;
            }

            return true;
        });
    }, [resources, searchQuery, selectedFilters]);

    const handleFilterChange = (category, newSelected) => {
        setSelectedFilters(prev => ({
            ...prev,
            [category]: newSelected
        }));
    };

    return (
        <Layout style={{ minHeight: '100%', background: '#fff' }}>
            <div style={{
                padding: '24px 40px',
                borderBottom: '1px solid #f0f0f0',
                background: '#fff'
            }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    <Title level={2} style={{ marginBottom: '16px' }}>
                        {type}
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px', display: 'block', marginBottom: '24px' }}>
                        Discover {filteredResources.length} {type.toLowerCase()} from the community
                    </Text>

                    <Input
                        size="large"
                        placeholder={`Search ${type.toLowerCase()}...`}
                        prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{ maxWidth: '600px', borderRadius: '8px' }}
                    />
                </div>
            </div>

            <Content style={{ padding: '40px', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
                <Layout style={{ background: '#fff' }}>
                    <Sider
                        width={280}
                        style={{ background: '#fff', marginRight: '40px' }}
                        breakpoint="lg"
                        collapsedWidth="0"
                    >
                        <FilterSidebar
                            filters={filters}
                            selectedFilters={selectedFilters}
                            onFilterChange={handleFilterChange}
                        />
                    </Sider>

                    <Content>
                        {filteredResources.length > 0 ? (
                            <Row gutter={[24, 24]}>
                                {filteredResources.map(resource => (
                                    <Col xs={24} sm={24} md={12} lg={12} xl={8} key={resource.id}>
                                        <ResourceCard resource={resource} type={type} />
                                    </Col>
                                ))}
                            </Row>
                        ) : (
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description={
                                    <Text type="secondary">
                                        No {type.toLowerCase()} found matching your criteria
                                    </Text>
                                }
                            />
                        )}
                    </Content>
                </Layout>
            </Content>
        </Layout>
    );
};

export default Library;
