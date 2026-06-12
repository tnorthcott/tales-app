import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, ActivityIndicator } from 'react-native';

import { VoiceProvider, useVoice } from './src/context/VoiceContext';
import OnboardingScreen from './src/screens/OnboardingScreen';
import VoiceSetupScreen from './src/screens/VoiceSetupScreen';
import HomeScreen from './src/screens/HomeScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { isSetUp, loading } = useVoice();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D0A1E', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#7C5CBF" size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={isSetUp ? 'Home' : 'Onboarding'}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0D0A1E' },
        animation: 'fade_from_bottom',
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="VoiceSetup" component={VoiceSetupScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Library" component={LibraryScreen} />
      <Stack.Screen name="Player" component={PlayerScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <VoiceProvider>
          <NavigationContainer>
            <StatusBar style="light" />
            <RootNavigator />
          </NavigationContainer>
        </VoiceProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
