import type { ClientMarkerInfo } from '@/lib/kivo/client-markers';

export type ClientStatus = 'active' | 'lead' | 'inactive';

export type ClientAttention =
  | { type: 'payment_overdue'; label: string }
  | { type: 'awaiting_payment'; label: string }
  | null;

export type ClientWork = {
  id: string;
  title: string;
  amount: number;
  progress: number;
};

export type ClientActivity = {
  id: string;
  title: string;
  detail?: string;
  amount?: number;
};

export type Client = {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  status: ClientStatus;
  monthlyRevenue: number;
  totalRevenue: number;
  outstanding: number;
  attention: ClientAttention;
  /** Marqueur TradingView — barre couleur personnalisée. */
  marker?: ClientMarkerInfo;
  lastActivityAt: string;
  currentWork?: ClientWork;
  activity: ClientActivity[];
};

export type ClientFilter = 'all' | 'active' | 'leads' | 'inactive';
export type ClientSort = 'recent' | 'revenue' | 'name';

export const DEMO_CLIENTS: Client[] = [
  {
    id: 'olivia-martin',
    firstName: 'Olivia',
    lastName: 'Martin',
    company: 'Studio Nova',
    status: 'active',
    monthlyRevenue: 4820,
    totalRevenue: 4820,
    outstanding: 1250,
    attention: null,
    marker: { color: '#1C8A5C', hint: 'Top client' },
    lastActivityAt: '2026-10-07T10:00:00Z',
    currentWork: {
      id: 'work-1',
      title: 'Website redesign',
      amount: 2500,
      progress: 0.8,
    },
    activity: [
      { id: 'a1', title: 'Payment received', amount: 1250, detail: '+$1,250' },
      { id: 'a2', title: 'Invoice sent', detail: '$2,500' },
      { id: 'a3', title: 'Proposal accepted' },
    ],
  },
  {
    id: 'john-smith',
    firstName: 'John',
    lastName: 'Smith',
    company: 'Smith Creative',
    status: 'active',
    monthlyRevenue: 2450,
    totalRevenue: 8920,
    outstanding: 0,
    attention: null,
    lastActivityAt: '2026-10-06T14:30:00Z',
    currentWork: {
      id: 'work-2',
      title: 'Brand identity',
      amount: 1800,
      progress: 0.45,
    },
    activity: [
      { id: 'a1', title: 'Payment received', amount: 900, detail: '+$900' },
      { id: 'a2', title: 'Project kickoff' },
    ],
  },
  {
    id: 'alex-morgan',
    firstName: 'Alex',
    lastName: 'Morgan',
    company: 'AM Design',
    status: 'active',
    monthlyRevenue: 980,
    totalRevenue: 6240,
    outstanding: 980,
    attention: { type: 'payment_overdue', label: 'Payment overdue' },
    lastActivityAt: '2026-10-05T09:15:00Z',
    currentWork: {
      id: 'work-3',
      title: 'Landing page',
      amount: 980,
      progress: 1,
    },
    activity: [
      { id: 'a1', title: 'Invoice overdue', detail: '$980' },
      { id: 'a2', title: 'Invoice sent', detail: '$980' },
    ],
  },
  {
    id: 'maya-brooks',
    firstName: 'Maya',
    lastName: 'Brooks',
    company: 'Brooks & Co',
    status: 'lead',
    monthlyRevenue: 0,
    totalRevenue: 0,
    outstanding: 0,
    attention: null,
    lastActivityAt: '2026-08-27T16:00:00Z',
    activity: [{ id: 'a1', title: 'Intro call scheduled' }],
  },
  {
    id: 'sarah-chen',
    firstName: 'Sarah',
    lastName: 'Chen',
    company: 'Chen Digital',
    status: 'active',
    monthlyRevenue: 1890,
    totalRevenue: 12400,
    outstanding: 0,
    attention: null,
    lastActivityAt: '2026-08-26T11:20:00Z',
    activity: [{ id: 'a1', title: 'Retainer renewed', detail: '$1,890/mo' }],
  },
  {
    id: 'lucas-bernard',
    firstName: 'Lucas',
    lastName: 'Bernard',
    company: 'Bernard Studio',
    status: 'active',
    monthlyRevenue: 1320,
    totalRevenue: 5400,
    outstanding: 660,
    attention: { type: 'awaiting_payment', label: 'Awaiting payment' },
    lastActivityAt: '2026-08-25T08:45:00Z',
    activity: [{ id: 'a1', title: 'Invoice sent', detail: '$660' }],
  },
  {
    id: 'emma-wilson',
    firstName: 'Emma',
    lastName: 'Wilson',
    company: 'Wilson Media',
    status: 'inactive',
    monthlyRevenue: 0,
    totalRevenue: 3200,
    outstanding: 0,
    attention: null,
    lastActivityAt: '2026-06-12T10:00:00Z',
    activity: [{ id: 'a1', title: 'Project completed' }],
  },
  {
    id: 'david-kim',
    firstName: 'David',
    lastName: 'Kim',
    company: 'Kim Ventures',
    status: 'active',
    monthlyRevenue: 960,
    totalRevenue: 7800,
    outstanding: 0,
    attention: null,
    lastActivityAt: '2026-08-24T13:00:00Z',
    activity: [{ id: 'a1', title: 'Payment received', amount: 960, detail: '+$960' }],
  },
];

export function getClients(demoEnabled: boolean): Client[] {
  return demoEnabled ? DEMO_CLIENTS : [];
}

export function getClientById(demoEnabled: boolean, id: string): Client | undefined {
  return getClients(demoEnabled).find((client) => client.id === id);
}

export function getClientInitials(client: Client): string {
  return `${client.firstName[0] ?? ''}${client.lastName[0] ?? ''}`.toUpperCase();
}

export function getClientDisplayName(client: Client): string {
  return `${client.firstName} ${client.lastName}`;
}

export function getClientsSummary(clients: Client[]) {
  const active = clients.filter((c) => c.status === 'active');
  return {
    activeCount: active.length,
    monthlyTotal: active.reduce((sum, c) => sum + c.monthlyRevenue, 0),
  };
}

export function filterClients(
  clients: Client[],
  filter: ClientFilter,
  query: string
): Client[] {
  let result = clients;

  if (filter === 'active') {
    result = result.filter((c) => c.status === 'active');
  } else if (filter === 'leads') {
    result = result.filter((c) => c.status === 'lead');
  } else if (filter === 'inactive') {
    result = result.filter((c) => c.status === 'inactive');
  }

  const q = query.trim().toLowerCase();
  if (q) {
    result = result.filter((c) => {
      const haystack = `${c.firstName} ${c.lastName} ${c.company}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  return result;
}

export function sortClients(clients: Client[], sort: ClientSort): Client[] {
  const sorted = [...clients];

  if (sort === 'revenue') {
    return sorted.sort((a, b) => b.monthlyRevenue - a.monthlyRevenue);
  }
  if (sort === 'name') {
    return sorted.sort((a, b) =>
      `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`)
    );
  }
  return sorted.sort(
    (a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
  );
}
