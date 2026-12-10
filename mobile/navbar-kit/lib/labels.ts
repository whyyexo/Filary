/** Labels navbar — Home · Clients · Work · Stats · More */
export type NavbarLabels = {
  tabs: {
    home: string;
    clients: string;
    projects: string;
    stats: string;
    more: string;
  };
};

export const defaultNavbarLabels: NavbarLabels = {
  tabs: {
    home: 'Home',
    clients: 'Clients',
    projects: 'Work',
    stats: 'Stats',
    more: 'More',
  },
};
