import React from 'react';
import clsx from 'clsx';

interface PageContainerProps {
    children: React.ReactNode;
    className?: string;
    maxWidth?: string;
}

const PageContainer: React.FC<PageContainerProps> = ({ children, className, maxWidth = 'max-w-[1400px]' }) => {
    return (
        <div className={clsx(
            "w-full mx-auto px-6 py-8 min-h-full",
            maxWidth,
            className
        )}>
            {children}
        </div>
    );
};

export default PageContainer;
