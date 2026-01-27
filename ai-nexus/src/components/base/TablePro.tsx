import React from 'react';
import { Table, ConfigProvider } from 'antd';
import type { TableProps } from 'antd';
import clsx from 'clsx';
import CardPro from './CardPro';

interface TableProProps<T> extends TableProps<T> {
    cardTitle?: React.ReactNode;
    extra?: React.ReactNode;
    toolbar?: React.ReactNode;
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

function TablePro<T extends object>({ cardTitle, extra, toolbar, className, ...props }: TableProProps<T>) {
    return (
        <CardPro title={cardTitle} extra={extra} className="h-full">
            {toolbar && (
                <div className="mb-4 flex items-center justify-between">
                    {toolbar}
                </div>
            )}
            <ConfigProvider theme={tableTheme}>
                <Table<T>
                    className={clsx("baize-table", className)}
                    size="middle"
                    {...props}
                />
            </ConfigProvider>
        </CardPro>
    );
}

export default TablePro;
