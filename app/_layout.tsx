import React from 'react';
import { Stack } from 'expo-router';
import { useAppStore } from '../src/store/appStore';

export default function RootLayout() {
  const { colors } = useAppStore();

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerBackTitle: 'Indietro',
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="clienti" options={{ title: 'Clienti' }} />
      <Stack.Screen name="cliente-form" options={{ title: 'Cliente' }} />
      <Stack.Screen name="lavori-da-fare" options={{ title: 'Lavori da Fare' }} />
      <Stack.Screen name="lavoro-da-fare-form" options={{ title: 'Lavoro da Fare' }} />
      <Stack.Screen name="lavori-fatti" options={{ title: 'Lavori Fatti' }} />
      <Stack.Screen name="lavoro-fatto-form" options={{ title: 'Lavoro Fatto' }} />
      <Stack.Screen name="nuovo-lavoro" options={{ title: 'Nuovo Lavoro' }} />
      <Stack.Screen name="nuovo-lavoro-vocale" options={{ title: 'Lavoro Vocale' }} />
      <Stack.Screen name="campi" options={{ title: 'Campi' }} />
      <Stack.Screen name="campo-form" options={{ title: 'Campo' }} />
      <Stack.Screen name="macchine" options={{ title: 'Macchine e Attrezzi' }} />
      <Stack.Screen name="macchina-form" options={{ title: 'Macchina' }} />
      <Stack.Screen name="statistiche" options={{ title: 'Statistiche' }} />
      <Stack.Screen name="ricerca" options={{ title: 'Ricerca / Debitori' }} />
      <Stack.Screen name="importa" options={{ title: 'Importa Lavori' }} />
      <Stack.Screen name="impostazioni" options={{ title: 'Impostazioni' }} />
    </Stack>
  );
}
