import React from 'react';
import { Card, Typography, Checkbox, Space, Input, Divider } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const FilterGroup = ({ title, options, selected, onChange }) => (
    <div style={{ marginBottom: '24px' }}>
        <Title level={5} style={{ fontSize: '14px', marginBottom: '12px' }}>
            {title}
        </Title>
        <Space direction="vertical" style={{ width: '100%' }}>
            {options.map(option => (
                <Checkbox
                    key={option}
                    checked={selected.includes(option)}
                    onChange={(e) => onChange(option, e.target.checked)}
                    style={{ marginLeft: 0 }}
                >
                    <Text style={{ fontSize: '14px' }}>{option}</Text>
                </Checkbox>
            ))}
        </Space>
    </div>
);

const FilterSidebar = ({ filters, selectedFilters, onFilterChange }) => {
    const categoryNames = {
        tasks: '任务类型',
        libraries: '库',
        tags: '标签'
    };

    const handleFilterChange = (category, value, checked) => {
        const currentSelected = selectedFilters[category] || [];
        let newSelected;

        if (checked) {
            newSelected = [...currentSelected, value];
        } else {
            newSelected = currentSelected.filter(item => item !== value);
        }

        onFilterChange(category, newSelected);
    };

    return (
        <Card
            bordered={false}
            style={{
                height: '100%',
                background: 'transparent',
                boxShadow: 'none'
            }}
            bodyStyle={{ padding: '0 16px 0 0' }}
        >
            {Object.entries(filters).map(([category, options], index) => (
                <React.Fragment key={category}>
                    <FilterGroup
                        title={categoryNames[category] || category.charAt(0).toUpperCase() + category.slice(1)}
                        options={options}
                        selected={selectedFilters[category] || []}
                        onChange={(value, checked) => handleFilterChange(category, value, checked)}
                    />
                    {index < Object.keys(filters).length - 1 && (
                        <Divider style={{ margin: '12px 0 24px 0' }} />
                    )}
                </React.Fragment>
            ))}
        </Card>
    );
};

export default FilterSidebar;
