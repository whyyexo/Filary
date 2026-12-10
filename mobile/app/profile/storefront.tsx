import { Redirect } from 'expo-router';

export default function StorefrontRoute() {
  return <Redirect href={{ pathname: '/workspace', params: { surface: 'storefront' } }} />;
}
