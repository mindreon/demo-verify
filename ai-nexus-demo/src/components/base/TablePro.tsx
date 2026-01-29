import React, { useState, useMemo } from 'react';
import { Table, ConfigProvider, Dropdown, Checkbox, Button } from 'antd';
import type { TableProps, ColumnType } from 'antd/es/table';
import { SettingOutlined, ReloadOutlined } from '@ant-design/icons';
import clsx from 'clsx';
import CardPro from './CardPro';

interface TableProProps<T> extends TableProps<T> {
    cardTitle?: React.ReactNode;
    extra?: React.ReactNode;
    toolbar?: React.ReactNode;
    enableColumnConfig?: boolean; // 是否启用列配置
    storageKey?: string; // localStorage key for persisting column config
}

// Custom theme for Table to match Glass/Tech style
const tableTheme = {
    components: {
        Table: {
            headerBg: 'rgba(240, 245, 255, 0.5)', // Transparent Blue
            headerColor: '#1f1f1f',
            headerBorderRadius: 8,
            borderColor: 'rgba(0,0,0,0.03)', // Very subtle border
            rowHoverBg: 'rgba(22, 119, 255, 0.05)', // Subtle Blue Hover
        },
    },
};

function TablePro<T extends object>({
    cardTitle,
    extra,
    toolbar,
    className,
    columns,
    enableColumnConfig = true,
    storageKey,
    ...props
}: TableProProps<T>) {
    // Get column keys for visibility control
    const allColumnKeys = useMemo(() => {
        return (columns || []).map((col: ColumnType<T>) => {
            const key = col.key || col.dataIndex;
            return typeof key === 'string' ? key : String(key);
        }).filter(Boolean);
    }, [columns]);

    // Load saved config from localStorage or use all columns
    const getInitialVisibleKeys = () => {
        if (storageKey) {
            const saved = localStorage.getItem(`table_columns_${storageKey}`);
            if (saved) {
                try {
                    return JSON.parse(saved);
                } catch {
                    return allColumnKeys;
                }
            }
        }
        return allColumnKeys;
    };

    const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(getInitialVisibleKeys);

    // Filter columns based on visibility
    const filteredColumns = useMemo(() => {
        if (!enableColumnConfig) return columns;
        return (columns || []).filter((col: ColumnType<T>) => {
            const key = col.key || col.dataIndex;
            const keyStr = typeof key === 'string' ? key : String(key);
            // Always show action column
            if (keyStr === 'action') return true;
            return visibleColumnKeys.includes(keyStr);
        });
    }, [columns, visibleColumnKeys, enableColumnConfig]);

    // Handle column visibility change
    const handleColumnChange = (key: string, checked: boolean) => {
        const newKeys = checked
            ? [...visibleColumnKeys, key]
            : visibleColumnKeys.filter(k => k !== key);
        setVisibleColumnKeys(newKeys);
        if (storageKey) {
            localStorage.setItem(`table_columns_${storageKey}`, JSON.stringify(newKeys));
        }
    };

    // Reset to all columns
    const handleReset = () => {
        setVisibleColumnKeys(allColumnKeys);
        if (storageKey) {
            localStorage.removeItem(`table_columns_${storageKey}`);
        }
    };

    // Column config dropdown content
    const columnConfigDropdown = enableColumnConfig ? (
        <div className="p-3 bg-white rounded-lg shadow-lg border border-gray-100 min-w-[200px]">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
                <span className="font-medium text-gray-700 text-sm">列配置</span>
                <Button
                    type="link"
                    size="small"
                    icon={<ReloadOutlined />}
                    onClick={handleReset}
                    className="text-xs p-0 h-auto"
                >
                    重置
                </Button>
            </div>
            <div className="space-y-1 max-h-[300px] overflow-y-auto">
                {(columns || []).map((col: ColumnType<T>) => {
                    const key = col.key || col.dataIndex;
                    const keyStr = typeof key === 'string' ? key : String(key);
                    // Skip action column from config
                    if (keyStr === 'action') return null;
                    const title = typeof col.title === 'string' ? col.title : keyStr;
                    return (
                        <div key={keyStr} className="flex items-center py-1 hover:bg-gray-50 rounded px-1">
                            <Checkbox
                                checked={visibleColumnKeys.includes(keyStr)}
                                onChange={(e) => handleColumnChange(keyStr, e.target.checked)}
                                className="text-sm"
                            >
                                <span className="text-gray-600">{title}</span>
                            </Checkbox>
                        </div>
                    );
                })}
            </div>
        </div>
    ) : null;

    // Combined extra with column config button
    const combinedExtra = (
        <div className="flex items-center gap-2">
            {extra}
            {enableColumnConfig && (
                <Dropdown
                    dropdownRender={() => columnConfigDropdown}
                    trigger={['click']}
                    placement="bottomRight"
                >
                    <Button
                        icon={<SettingOutlined />}
                        size="small"
                        className="text-gray-500 hover:text-tech-blue border-gray-200"
                    >
                        列配置
                    </Button>
                </Dropdown>
            )}
        </div>
    );

    return (
        <CardPro title={cardTitle} extra={combinedExtra} className="h-full">
            {toolbar && (
                <div className="mb-4 flex items-center justify-between">
                    {toolbar}
                </div>
            )}
            <ConfigProvider theme={tableTheme}>
                <Table<T>
                    className={clsx("baize-table", className)}
                    size="middle"
                    columns={filteredColumns as ColumnType<T>[]}
                    {...props}
                />
            </ConfigProvider>
        </CardPro>
    );
}

export default TablePro;
