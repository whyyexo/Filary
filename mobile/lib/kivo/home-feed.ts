export type AttentionItem = {
  id: string;
  label: string;
  detail?: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  subtitle: string;
};

export const DEMO_ATTENTION: AttentionItem[] = [
  {
    id: 'overdue',
    label: '2 invoices overdue',
    detail: 'Alex Morgan · $980 · Olivia Martin · $1,250',
  },
  {
    id: 'awaiting',
    label: '1 payment awaiting',
    detail: 'Studio Nova · Website redesign',
  },
  {
    id: 'quote',
    label: '1 quote expiring tomorrow',
    detail: 'Maya Brooks · Brand audit · $3,200',
  },
];

export const DEMO_ACTIVITY: ActivityItem[] = [
  {
    id: 'pay-1',
    title: 'Payment received',
    subtitle: '$1,250 from Olivia Martin · 2h ago',
  },
  {
    id: 'inv-1',
    title: 'Invoice sent',
    subtitle: 'INV-2048 · John Smith · $900 · 4h ago',
  },
  {
    id: 'client-1',
    title: 'New lead',
    subtitle: 'Maya Brooks · Brooks & Co · Yesterday',
  },
  {
    id: 'deadline-1',
    title: 'Milestone completed',
    subtitle: 'Website redesign · Homepage signed off · Yesterday',
  },
  {
    id: 'pay-2',
    title: 'Payment received',
    subtitle: '$900 from John Smith · Mon',
  },
];

export function getHomeAttention(demoEnabled: boolean): AttentionItem[] {
  return demoEnabled ? DEMO_ATTENTION : [];
}

export function getHomeActivity(demoEnabled: boolean): ActivityItem[] {
  return demoEnabled ? DEMO_ACTIVITY : [];
}
