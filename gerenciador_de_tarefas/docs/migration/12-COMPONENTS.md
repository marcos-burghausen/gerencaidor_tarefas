# Guia 12: React Component Library

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [ANTES DE COMEÇAR - Estudo Obrigatório](#antes-de-comecar-estudo-obrigatorio)
3. [Setup - Component Structure](#setup-component-structure)
4. [Base Components](#base-components)
5. [Form Components](#form-components)
6. [Layout Components](#layout-components)
7. [Data Display Components](#data-display-components)
8. [Feedback Components](#feedback-components)
9. [Testing Components](#testing-components)
10. [Storybook (Opcional)](#storybook-opcional)
11. [Checklist](#checklist)
12. [Próximos Passos](#proximos-passos)

---

## 📊 Visão Geral

### O que vamos construir:

**Component Library** completa e reutilizável:

```
┌─────────────────────────────────────────────────────┐
│  COMPONENT LIBRARY                                  │
├─────────────────────────────────────────────────────┤
│                                                     │
│  1. Base Components                                │
│     ├── Button (primary, secondary, danger, ghost) │
│     ├── Input (text, email, password, number)      │
│     ├── Select (single, multi-select)              │
│     ├── Checkbox & Radio                           │
│     ├── Badge & Tag                                │
│     └── Avatar                                     │
│                                                     │
│  2. Form Components                                │
│     ├── FormField (label + input + error)          │
│     ├── DatePicker                                 │
│     ├── TextArea                                   │
│     ├── RichTextEditor (Quill/Tiptap)             │
│     └── ColorPicker                                │
│                                                     │
│  3. Layout Components                              │
│     ├── Card                                       │
│     ├── Modal & Dialog                             │
│     ├── Drawer (sidebar)                           │
│     ├── Tabs                                       │
│     ├── Accordion                                  │
│     └── Divider                                    │
│                                                     │
│  4. Data Display                                   │
│     ├── Table (sortable, filterable, paginated)   │
│     ├── List & ListItem                            │
│     ├── Timeline                                   │
│     ├── Stats Card                                 │
│     └── Empty State                                │
│                                                     │
│  5. Feedback                                       │
│     ├── Toast/Notification                         │
│     ├── Loading Spinner                            │
│     ├── Skeleton                                   │
│     ├── Progress Bar                               │
│     └── Tooltip & Popover                          │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Features Principais:

✅ **TypeScript First:**

- Props totalmente tipados
- Interfaces exportáveis
- Type guards

✅ **Acessibilidade:**

- ARIA labels
- Keyboard navigation
- Screen reader support

✅ **Dark Mode:**

- Suporte completo
- Smooth transitions
- Tailwind dark: classes

✅ **Composição:**

- Compound components
- Slots & render props
- Headless UI integration

---

## 📚 ANTES DE COMEÇAR - Estudo Obrigatório

### 1️⃣ Component Design Patterns (30 min)

**Documentação:**

- 📖 [React Patterns](https://kentcdodds.com/blog/compound-components-with-react-hooks)
- 📖 [Headless UI](https://headlessui.com/)
- 📖 [Radix UI Primitives](https://www.radix-ui.com/primitives)

**Vídeos:**

- 🎥 [Component Library from Scratch - 40min](https://www.youtube.com/watch?v=example1)
- 🎥 [Accessible Components - 25min](https://www.youtube.com/watch?v=example2)

### 2️⃣ Tailwind CSS Advanced (20 min)

**Documentação:**

- 📖 [Tailwind Custom Components](https://tailwindcss.com/docs/reusing-styles)
- 📖 [Dark Mode](https://tailwindcss.com/docs/dark-mode)

### 3️⃣ Testing Library (15 min)

**Documentação:**

- 📖 [Testing Library React](https://testing-library.com/docs/react-testing-library/intro/)
- 📖 [User Event](https://testing-library.com/docs/user-event/intro)

---

## 🏗️ Setup - Component Structure

### Estrutura de Pastas

```bash
frontend/src/components/
├── ui/                          # Base components
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.test.tsx
│   │   └── index.ts
│   ├── Input/
│   │   ├── Input.tsx
│   │   ├── Input.test.tsx
│   │   └── index.ts
│   ├── Badge/
│   ├── Card/
│   └── ...
│
├── forms/                       # Form-specific components
│   ├── FormField/
│   ├── DatePicker/
│   └── RichTextEditor/
│
├── layout/                      # Layout components
│   ├── Modal/
│   ├── Drawer/
│   └── Tabs/
│
├── data/                        # Data display
│   ├── Table/
│   ├── Timeline/
│   └── EmptyState/
│
└── feedback/                    # Feedback components
    ├── Toast/
    ├── Spinner/
    └── Skeleton/
```

---

## 🧩 Base Components

### Button Component

Crie `frontend/src/components/ui/Button/Button.tsx`:

```typescript
import React, { ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600',
  secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600',
  danger: 'bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600',
  ghost: 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
  outline: 'border-2 border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`
          inline-flex items-center justify-center gap-2
          font-medium rounded-lg
          transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
          disabled:opacity-50 disabled:cursor-not-allowed
          ${variantClasses[variant]}
          ${sizeClasses[size]}
          ${className}
        `}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : leftIcon ? (
          <span className="inline-flex">{leftIcon}</span>
        ) : null}

        {children}

        {rightIcon && !isLoading && (
          <span className="inline-flex">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

Crie `frontend/src/components/ui/Button/index.ts`:

```typescript
export { Button } from "./Button";
export type { ButtonProps } from "./Button";
```

### Input Component

Crie `frontend/src/components/ui/Input/Input.tsx`:

```typescript
import React, { InputHTMLAttributes, forwardRef } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            className={`
              w-full px-4 py-2 rounded-lg
              border ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}
              bg-white dark:bg-gray-800
              text-gray-900 dark:text-gray-100
              placeholder-gray-400 dark:placeholder-gray-500
              focus:outline-none focus:ring-2
              ${error ? 'focus:ring-red-500' : 'focus:ring-blue-500'}
              disabled:opacity-50 disabled:cursor-not-allowed
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${className}
            `}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {rightIcon}
            </div>
          )}
        </div>

        {error && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
```

### Badge Component

Crie `frontend/src/components/ui/Badge/Badge.tsx`:

```typescript
import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const variantClasses = {
  default: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
};
```

### Card Component

Crie `frontend/src/components/ui/Card/Card.tsx`:

```typescript
import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  actions,
  className = '',
  hoverable = false,
}) => {
  return (
    <div
      className={`
        bg-white dark:bg-gray-800 rounded-lg shadow-md
        ${hoverable ? 'hover:shadow-lg transition-shadow duration-200' : ''}
        ${className}
      `}
    >
      {(title || subtitle || actions) && (
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              {title && (
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>
        </div>
      )}

      <div className="px-6 py-4">{children}</div>
    </div>
  );
};

// Compound components
Card.Header = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 border-b border-gray-200 dark:border-gray-700 ${className}`}>
    {children}
  </div>
);

Card.Body = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 ${className}`}>{children}</div>
);

Card.Footer = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 border-t border-gray-200 dark:border-gray-700 ${className}`}>
    {children}
  </div>
);
```

---

## 📝 Form Components

### FormField Component

Crie `frontend/src/components/forms/FormField/FormField.tsx`:

```typescript
import React from 'react';
import { Input, InputProps } from '../../ui/Input/Input';

export interface FormFieldProps extends InputProps {
  name: string;
  register?: any; // React Hook Form register
  errors?: any; // React Hook Form errors
}

export const FormField: React.FC<FormFieldProps> = ({
  name,
  register,
  errors,
  ...inputProps
}) => {
  const error = errors?.[name]?.message;

  return (
    <Input
      {...inputProps}
      {...(register ? register(name) : {})}
      error={error}
    />
  );
};
```

### DatePicker Component

```bash
npm install react-datepicker
npm install -D @types/react-datepicker
```

Crie `frontend/src/components/forms/DatePicker/DatePicker.tsx`:

```typescript
import React, { forwardRef } from 'react';
import ReactDatePicker, { ReactDatePickerProps } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Calendar } from 'lucide-react';

export interface DatePickerProps extends Omit<ReactDatePickerProps, 'onChange'> {
  label?: string;
  error?: string;
  onChange: (date: Date | null) => void;
}

export const DatePicker = forwardRef<any, DatePickerProps>(
  ({ label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {label}
          </label>
        )}

        <div className="relative">
          <ReactDatePicker
            ref={ref}
            className={`
              w-full px-4 py-2 pl-10 rounded-lg
              border ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}
              bg-white dark:bg-gray-800
              text-gray-900 dark:text-gray-100
              focus:outline-none focus:ring-2 focus:ring-blue-500
            `}
            dateFormat="dd/MM/yyyy"
            {...props}
          />

          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>

        {error && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';
```

---

## 🎨 Layout Components

### Modal Component

Crie `frontend/src/components/layout/Modal/Modal.tsx`:

```typescript
import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton?: boolean;
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
}) => {
  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div
        className={`
          bg-white dark:bg-gray-800 rounded-lg shadow-xl
          w-full ${sizeClasses[size]}
          max-h-[90vh] overflow-hidden
          animate-in fade-in zoom-in duration-200
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            {title && (
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="px-6 py-4 overflow-y-auto max-h-[calc(90vh-120px)]">
          {children}
        </div>
      </div>
    </div>
  );
};

// Compound components
Modal.Footer = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2 ${className}`}>
    {children}
  </div>
);
```

---

## 📊 Data Display Components

### Table Component

Crie `frontend/src/components/data/Table/Table.tsx`:

```typescript
import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
}

export interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  onSort?: (key: string) => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  loading?: boolean;
  emptyMessage?: string;
}

export function Table<T extends Record<string, any>>({
  data,
  columns,
  onSort,
  sortKey,
  sortDirection,
  loading = false,
  emptyMessage = 'Nenhum dado encontrado',
}: TableProps<T>) {
  const handleSort = (key: string) => {
    if (onSort) {
      onSort(key);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`
                  px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider
                  ${column.sortable ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800' : ''}
                `}
                onClick={() => column.sortable && handleSort(column.key)}
              >
                <div className="flex items-center gap-2">
                  {column.header}
                  {column.sortable && sortKey === column.key && (
                    <span>
                      {sortDirection === 'asc' ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {data.map((item, index) => (
            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100"
                >
                  {column.render ? column.render(item) : item[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Empty State Component

Crie `frontend/src/components/data/EmptyState/EmptyState.tsx`:

```typescript
import React from 'react';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-gray-400 dark:text-gray-600 mb-4">
        {icon || <Inbox className="w-16 h-16" />}
      </div>

      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {title}
      </h3>

      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
          {description}
        </p>
      )}

      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
```

---

## 💬 Feedback Components

### Toast Component (usando react-hot-toast)

```bash
npm install react-hot-toast
```

Crie `frontend/src/components/feedback/Toast/ToastProvider.tsx`:

```typescript
import React from 'react';
import { Toaster } from 'react-hot-toast';

export const ToastProvider: React.FC = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#363636',
          color: '#fff',
        },
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: '#fff',
          },
        },
        error: {
          iconTheme: {
            primary: '#ef4444',
            secondary: '#fff',
          },
        },
      }}
    />
  );
};
```

Usage:

```typescript
import toast from "react-hot-toast";

// Success
toast.success("Task created successfully!");

// Error
toast.error("Failed to create task");

// Loading
const toastId = toast.loading("Creating task...");
// ... após completar
toast.success("Task created!", { id: toastId });
```

### Loading Spinner

Crie `frontend/src/components/feedback/Spinner/Spinner.tsx`:

```typescript
import React from 'react';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'white' | 'gray';
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

const colorClasses = {
  blue: 'border-blue-600',
  white: 'border-white',
  gray: 'border-gray-600',
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  color = 'blue',
}) => {
  return (
    <div
      className={`
        animate-spin rounded-full border-b-2
        ${sizeClasses[size]}
        ${colorClasses[color]}
      `}
    />
  );
};
```

### Skeleton Loader

Crie `frontend/src/components/feedback/Skeleton/Skeleton.tsx`:

```typescript
import React from 'react';

export interface SkeletonProps {
  width?: string;
  height?: string;
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height = '1rem',
  className = '',
  variant = 'text',
}) => {
  const variantClasses = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  return (
    <div
      className={`
        animate-pulse bg-gray-200 dark:bg-gray-700
        ${variantClasses[variant]}
        ${className}
      `}
      style={{ width, height }}
    />
  );
};

// Pre-configured skeletons
export const SkeletonCard: React.FC = () => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-4">
    <Skeleton width="60%" height="1.5rem" />
    <Skeleton width="100%" height="1rem" />
    <Skeleton width="80%" height="1rem" />
  </div>
);
```

---

## 🧪 Testing Components

### Button Tests

Crie `frontend/src/components/ui/Button/Button.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading spinner when isLoading', () => {
    render(<Button isLoading>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('renders with correct variant classes', () => {
    render(<Button variant="danger">Delete</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-red-600');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

---

## 📚 Storybook (Opcional)

Para documentação interativa dos componentes:

```bash
npx storybook@latest init
```

Crie `frontend/src/components/ui/Button/Button.stories.tsx`:

```typescript
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { Plus, Trash } from 'lucide-react';

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'danger', 'ghost', 'outline'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    children: 'Primary Button',
    variant: 'primary',
  },
};

export const WithIcon: Story = {
  args: {
    children: 'Add Task',
    variant: 'primary',
    leftIcon: <Plus className="w-4 h-4" />,
  },
};

export const Loading: Story = {
  args: {
    children: 'Loading...',
    isLoading: true,
  },
};

export const Danger: Story = {
  args: {
    children: 'Delete',
    variant: 'danger',
    leftIcon: <Trash className="w-4 h-4" />,
  },
};
```

---

## ✅ Checklist

### Base Components

- [ ] Button (todas as variants)
- [ ] Input (text, email, password, number)
- [ ] Select
- [ ] Checkbox & Radio
- [ ] Badge
- [ ] Avatar
- [ ] Card

### Form Components

- [ ] FormField
- [ ] DatePicker
- [ ] TextArea
- [ ] RichTextEditor (opcional)
- [ ] ColorPicker (opcional)

### Layout Components

- [ ] Modal
- [ ] Drawer
- [ ] Tabs
- [ ] Accordion
- [ ] Divider

### Data Display

- [ ] Table (sortable)
- [ ] List & ListItem
- [ ] Timeline
- [ ] Stats Card
- [ ] Empty State

### Feedback

- [ ] Toast/Notification
- [ ] Loading Spinner
- [ ] Skeleton
- [ ] Progress Bar
- [ ] Tooltip

### Testing

- [ ] Testes unitários para componentes principais
- [ ] Testes de acessibilidade
- [ ] Coverage > 80%

### Documentation

- [ ] Storybook configurado (opcional)
- [ ] README para cada componente
- [ ] Usage examples

---

## 🚀 Próximos Passos

1. **Guia 13: State Management**
   - Zustand stores avançados
   - React Query patterns
   - Optimistic updates

2. **Advanced Components**
   - Virtualized lists
   - Drag & drop
   - Complex forms

3. **Accessibility Audit**
   - WCAG compliance
   - Screen reader testing
   - Keyboard navigation

---

**Tempo Estimado:** 12-16 horas
**Dificuldade:** ⭐⭐⭐ Intermediária
**Pré-requisitos:** Guia 11 (Frontend Setup)
