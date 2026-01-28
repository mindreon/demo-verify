import React from 'react';
import { Button } from 'antd';
import type { ButtonProps } from 'antd';
import clsx from 'clsx';

interface ButtonProProps extends ButtonProps {
    gradient?: boolean;
}

const ButtonPro: React.FC<ButtonProProps> = ({ gradient, className, children, type = 'default', ...props }) => {
    // If gradient is true, we apply a special class and override standard styles
    const isGradient = gradient || (type === 'primary' && gradient !== false);

    return (
        <Button
            type={type}
            className={clsx(
                isGradient && "bg-gradient-to-r from-tech-blue to-tech-purple border-none hover:!bg-gradient-to-br hover:!from-blue-500 hover:!to-purple-600 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5",
                className
            )}
            {...props}
        >
            {children}
        </Button>
    );
};

export default ButtonPro;
