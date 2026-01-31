import React from 'react';
import { Button } from 'antd';
import type { ButtonProps } from 'antd';
import clsx from 'clsx';

interface ButtonProProps extends ButtonProps {
    gradient?: boolean;
}

const ButtonPro = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProProps>(({ gradient, className, children, type = 'default', ...props }, ref) => {
    // Premium gradient style
    const isGradient = gradient || (type === 'primary' && gradient !== false);

    return (
        <Button
            ref={ref}
            type={type}
            className={clsx(
                // Base styles
                "font-medium tracking-wide",
                // Gradient variant (Active/Primary actions)
                isGradient && [
                    "border-none shadow-md",
                    "bg-gradient-to-r from-blue-600 to-indigo-600", // More professional blue-indigo gradient
                    "hover:!bg-gradient-to-br hover:!from-blue-500 hover:!to-indigo-500",
                    "active:!from-blue-700 active:!to-indigo-700",
                    "text-white hover:text-white",
                    "transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg"
                ],
                // Ghost/Text variant refinements
                type === 'text' && "hover:bg-gray-100 text-gray-600 hover:text-gray-900",
                type === 'default' && "border-gray-200 text-gray-700 hover:text-blue-600 hover:border-blue-300 shadow-sm hover:shadow",
                className
            )}
            {...props}
        >
            {children}
        </Button>
    );
});

ButtonPro.displayName = 'ButtonPro';

export default ButtonPro;
