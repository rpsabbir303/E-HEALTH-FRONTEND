'use client';

import { useTimer, formatTimeFromDate, getTimeComponents } from '@/hooks/use-timer';
import { cn } from '@/lib/utils';
import { Phone, Clock, Timer, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CallTimerProps {
  autoStart?: boolean;
  className?: string;
  onTimeUpdate?: (seconds: number) => void;
  variant?: 'default' | 'compact' | 'badge';
  showIcon?: boolean;
  warningThreshold?: number; // seconds after which to show warning
}

export function CallTimer({ 
  autoStart = true, 
  className, 
  onTimeUpdate,
  variant = 'default',
  showIcon = true,
  warningThreshold = 300 // 5 minutes
}: CallTimerProps) {
  const { formattedTime, elapsedSeconds, isRunning } = useTimer(autoStart);

  useEffect(() => {
    if (onTimeUpdate) {
      onTimeUpdate(elapsedSeconds);
    }
  }, [elapsedSeconds, onTimeUpdate]);

  const isWarning = elapsedSeconds >= warningThreshold;

  if (variant === 'badge') {
    return (
      <div className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold",
        isWarning 
          ? "bg-red-100 text-red-700 animate-pulse" 
          : "bg-blue-100 text-blue-700",
        className
      )}>
        {showIcon && (isRunning ? <Phone className="h-3 w-3" /> : <Timer className="h-3 w-3" />)}
        {formattedTime}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={cn(
        "flex items-center gap-1.5 text-sm font-mono",
        isWarning ? "text-red-600" : "text-gray-600",
        className
      )}>
        {showIcon && <Timer className="h-3.5 w-3.5" />}
        <span className="font-bold">{formattedTime}</span>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-center gap-3 p-3 rounded-lg border",
      isWarning 
        ? "bg-red-50 border-red-200" 
        : "bg-blue-50 border-blue-100",
      className
    )}>
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center",
        isWarning ? "bg-red-100" : "bg-blue-100"
      )}>
        {isRunning ? (
          <Phone className={cn("h-5 w-5", isWarning ? "text-red-600 animate-pulse" : "text-blue-600")} />
        ) : (
          <Timer className={cn("h-5 w-5", isWarning ? "text-red-600" : "text-blue-600")} />
        )}
      </div>
      <div>
        <p className={cn(
          "text-[10px] font-bold uppercase tracking-wider",
          isWarning ? "text-red-600" : "text-blue-600"
        )}>
          {isRunning ? 'Llamada en curso' : 'Tiempo de atención'}
        </p>
        <p className={cn(
          "text-xl font-mono font-black leading-none",
          isWarning ? "text-red-700" : "text-blue-700"
        )}>
          {formattedTime}
        </p>
      </div>
      {isWarning && (
        <AlertTriangle className="h-5 w-5 text-red-500 ml-auto" />
      )}
    </div>
  );
}

interface CaseLifecycleTimerProps {
  createdAt: string;
  closedAt?: string;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
}

export function CaseLifecycleTimer({ 
  createdAt, 
  closedAt, 
  className,
  variant = 'default'
}: CaseLifecycleTimerProps) {
  const [timeComponents, setTimeComponents] = useState(getTimeComponents(createdAt, closedAt));
  
  useEffect(() => {
    if (closedAt) return; // If closed, don't update
    
    const interval = setInterval(() => {
      setTimeComponents(getTimeComponents(createdAt, closedAt));
    }, 1000);

    return () => clearInterval(interval);
  }, [createdAt, closedAt]);

  const { days, hours, minutes, seconds } = timeComponents;
  const isClosed = !!closedAt;

  if (variant === 'compact') {
    if (days > 0) {
      return (
        <span className={cn("font-mono text-sm", className)}>
          {days}d {hours}h
        </span>
      );
    }
    if (hours > 0) {
      return (
        <span className={cn("font-mono text-sm", className)}>
          {hours}h {minutes}m
        </span>
      );
    }
    return (
      <span className={cn("font-mono text-sm", className)}>
        {minutes}m {seconds}s
      </span>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Clock className="h-4 w-4 text-gray-400" />
        <div className="flex items-baseline gap-1">
          {days > 0 && (
            <>
              <span className="text-lg font-bold text-gray-900">{days}</span>
              <span className="text-xs text-gray-500">días</span>
            </>
          )}
          {(days > 0 || hours > 0) && (
            <>
              <span className="text-lg font-bold text-gray-900">{hours}</span>
              <span className="text-xs text-gray-500">h</span>
            </>
          )}
          <span className="text-lg font-bold text-gray-900">{minutes}</span>
          <span className="text-xs text-gray-500">m</span>
          {days === 0 && hours === 0 && (
            <>
              <span className="text-lg font-bold text-gray-900">{seconds}</span>
              <span className="text-xs text-gray-500">s</span>
            </>
          )}
        </div>
        {isClosed && (
          <span className="text-[10px] px-1.5 py-0.5 bg-green-100 text-green-700 rounded font-bold">
            CERRADO
          </span>
        )}
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn(
      "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs",
      isClosed ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-700",
      className
    )}>
      <Clock className="h-3 w-3" />
      <span className="font-mono font-bold">
        {days > 0 && `${days}d `}
        {(days > 0 || hours > 0) && `${hours}h `}
        {minutes}m
        {days === 0 && hours === 0 && ` ${seconds}s`}
      </span>
    </div>
  );
}
