import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* 1. This is your Login (app/index.tsx) */}
      <Stack.Screen name="index" /> 
      
      {/* 2. This is your Registration (app/register.tsx) */}
      <Stack.Screen 
        name="register" 
        options={{ 
          headerShown: true, 
          title: 'Create Account' 
        }} 
      />
      
      {/* 3. The Main App (app/(tabs)/...) */}
      <Stack.Screen name="(tabs)" />

      {/* 4. The Details Page (app/details.tsx) */}
      <Stack.Screen 
        name="details" 
        options={{ 
          headerShown: true, 
          title: 'Apartment Details' 
        }} 
      />
    </Stack>
  );
}