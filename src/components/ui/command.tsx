'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

interface CommandProps extends React.HTMLAttributes<HTMLDivElement> {}

function Command({ className, ...props }: CommandProps) {
  return (
    <div
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-md bg-white text-gray-900',
        className
      )}
      {...props}
    />
  );
}

interface CommandInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <div className="flex items-center border-b px-3">
        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        <input
          ref={ref}
          className={cn(
            'flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
CommandInput.displayName = 'CommandInput';

interface CommandListProps extends React.HTMLAttributes<HTMLDivElement> {}

function CommandList({ className, ...props }: CommandListProps) {
  return (
    <div
      className={cn('max-h-[300px] overflow-y-auto overflow-x-hidden', className)}
      {...props}
    />
  );
}

interface CommandEmptyProps extends React.HTMLAttributes<HTMLDivElement> {}

function CommandEmpty({ className, ...props }: CommandEmptyProps) {
  return (
    <div
      className={cn('py-6 text-center text-sm text-gray-500', className)}
      {...props}
    />
  );
}

interface CommandGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  heading?: string;
}

function CommandGroup({ className, heading, children, ...props }: CommandGroupProps) {
  return (
    <div
      className={cn('overflow-hidden p-1 text-gray-900', className)}
      {...props}
    >
      {heading && (
        <div className="px-2 py-1.5 text-xs font-medium text-gray-500">
          {heading}
        </div>
      )}
      {children}
    </div>
  );
}

interface CommandItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  value?: string;
  onSelect?: (value: string) => void;
  disabled?: boolean;
}

function CommandItem({ className, value, onSelect, disabled, children, ...props }: CommandItemProps) {
  return (
    <div
      className={cn(
        'relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none',
        disabled 
          ? 'pointer-events-none opacity-50' 
          : 'hover:bg-gray-100 hover:text-gray-900',
        className
      )}
      onClick={() => !disabled && value && onSelect?.(value)}
      {...props}
    >
      {children}
    </div>
  );
}

interface CommandSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {}

function CommandSeparator({ className, ...props }: CommandSeparatorProps) {
  return (
    <div
      className={cn('-mx-1 h-px bg-gray-200', className)}
      {...props}
    />
  );
}

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
};
