import { Redirect, useLocalSearchParams } from 'expo-router';

import { ClientHub } from '@/components/clients/ClientHub';
import { getClientById } from '@/lib/kivo/clients';
import { useDemo } from '@/lib/kivo/demo';

export default function ClientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { demoEnabled } = useDemo();
  const client = id ? getClientById(demoEnabled, id) : undefined;

  if (!client) {
    return <Redirect href="/(tabs)/clients" />;
  }

  return <ClientHub client={client} />;
}
