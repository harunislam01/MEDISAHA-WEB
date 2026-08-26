/**
 * @file FormInput.tsx
 * @description Standardized accessible input field wrapper with labels, ARIA attributes, and validation error display.
 */

import React, { useId } from 'react';

type FormInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    register?: any;
    error?: string;
};

export const FormInput: React.FC<FormInputProps> = ({ label, register, error, id, ...rest }) => {
    const generatedId = useId();
    const inputId = id || register?.name || generatedId;
    const errorId = `${inputId}-error`;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-semibold text-gray-700 mb-2">
                    {label}
                </label>
            )}
            <input
                id={inputId}
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                {...(register || {})}
                {...rest}
                className={`w-full px-4 py-3 border rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 ${
                    error
                        ? 'border-red-500 focus:ring-red-500 bg-red-50/50'
                        : 'border-gray-200 focus:ring-emerald-500 bg-white hover:border-gray-300'
                } ${rest.disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}`}
            />
            {error && (
                <p id={errorId} role="alert" className="text-red-500 text-xs mt-1.5 font-medium animate-fadeIn">
                    {error}
                </p>
            )}
        </div>
    );
};