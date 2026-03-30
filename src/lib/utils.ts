import { clsx, type ClassValue } from 'clsx';
import { format, formatDistanceToNow, differenceInDays, isPast } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), 'MMM dd, yyyy');
}

export function formatDateShort(date: Date | string): string {
  return format(new Date(date), 'MMM dd');
}

export function timeAgo(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function daysUntil(date: Date | string): number {
  return differenceInDays(new Date(date), new Date());
}

export function isOverdue(date: Date | string): boolean {
  return isPast(new Date(date));
}

export function percentageColor(value: number): string {
  if (value >= 80) return 'text-success-700';
  if (value >= 50) return 'text-warning-700';
  return 'text-danger-700';
}

export function healthColor(status: string): string {
  switch (status) {
    case 'GREEN': return 'bg-success-500';
    case 'AMBER': return 'bg-warning-500';
    case 'RED': return 'bg-danger-500';
    default: return 'bg-gray-400';
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case 'COMPLETED':
    case 'DONE':
    case 'ACHIEVED':
      return 'bg-success-500 text-white';
    case 'IN_PROGRESS':
      return 'bg-primary-500 text-white';
    case 'ON_HOLD':
    case 'BLOCKED':
    case 'AT_RISK':
      return 'bg-warning-500 text-white';
    case 'CANCELLED':
    case 'MISSED':
      return 'bg-danger-500 text-white';
    default:
      return 'bg-gray-200 text-gray-700';
  }
}

export function severityColor(severity: string): string {
  switch (severity) {
    case 'CRITICAL': return 'border-danger-500 bg-danger-50';
    case 'WARNING': return 'border-warning-500 bg-warning-50';
    case 'INFO': return 'border-primary-500 bg-primary-50';
    default: return 'border-gray-300 bg-gray-50';
  }
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function calculateBudgetHealth(planned: number, actual: number): string {
  if (planned === 0) return 'GREEN';
  const ratio = actual / planned;
  if (ratio <= 0.9) return 'GREEN';
  if (ratio <= 1.1) return 'AMBER';
  return 'RED';
}
