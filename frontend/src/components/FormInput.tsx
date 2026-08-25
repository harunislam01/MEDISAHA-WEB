/**
 * @file FormInput.tsx
 * @description Standardized input field wrapper with labels and validation error display.
 */

import React from 'react';

type FormInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    register?: any;
    error?: string;
};

export const FormInput: React.FC<FormInputProps> = ({ label, register, error, ...rest }) => {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {label}
                </label>
            )}
            <input
                {...(register || {})}
                {...rest}
                className={`w-full px-4 py-3 border rounded-xl text-sm outline-none transition-all focus:ring-2 ${error
                    ? 'border-red-500 focus:ring-red-500 bg-red-50'
                    : 'border-gray-200 focus:ring-emerald-500 bg-white'
                    } ${rest.disabled
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : ''
                    }`}
            />
            {error && <p className="text-red-500 text-xs mt-1 font-medium">{error}</p>}
        </div>
    );
};