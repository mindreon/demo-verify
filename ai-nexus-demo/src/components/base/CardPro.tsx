import React from 'react';
import clsx from 'clsx';

interface CardProProps {
    title?: React.ReactNode;
    extra?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
    bordered?: boolean; // Keep for compatibility but might ignore in style
}

const CardPro: React.FC<CardProProps> = ({ title, extra, className, children }) => {
    return (
        <div className={clsx(
            "bg-surface/80 backdrop-blur-xs border border-white/20 shadow-sm rounded-xl overflow-hidden",
            "flex flex-col transition-all duration-200 hover:shadow-md",
            className
        )}>
            {(title || extra) && (
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-background to-surface/50">
                    <div className="text-lg font-semibold text-gray-800 tracking-tight flex items-center gap-2">
                        {title}
                    </div>
                    {extra && <div className="text-sm text-gray-500">{extra}</div>}
                </div>
            )}
            <div className="p-6">
                {children}
            </div>
        </div>
    );
};

export default CardPro;
