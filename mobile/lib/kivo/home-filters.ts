import type { FilterOption } from '@/components/home/SectionFilterDropdown';

export const ACTIVITY_TYPE_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All activity' },
  { id: 'payments', label: 'Payments' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'clients', label: 'Clients' },
  { id: 'projects', label: 'Projects' },
];

export const ACTIVITY_DATE_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All time' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
];

export const ATTENTION_TYPE_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All items' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'quotes', label: 'Quotes' },
  { id: 'deadlines', label: 'Deadlines' },
];

export const ATTENTION_DATE_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All time' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
];
