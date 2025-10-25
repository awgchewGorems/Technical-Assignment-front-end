export const environment = {
  production: true,
  apiUrl: typeof window !== 'undefined' ? (window as any)['apiUrl'] : 'https://your-default-api.com',
};
