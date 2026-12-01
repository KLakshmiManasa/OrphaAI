import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import ProtectedRoute from './src/auth/ProtectedRoute';
import CapsuleBotLauncher from './src/components/CapsuleBotLauncher';
import { ErrorBoundary } from './src/components/CommonUI';
import TopHeaderBar from './src/components/TopHeaderBar';
import { PredictionProvider, usePredictionContext } from './src/context/PredictionContext';
import AdminScreen from './src/screens/AdminScreen';
import ChatbotScreen from './src/screens/ChatbotScreen';
import DiseaseDetailScreen from './src/screens/DiseaseDetailScreen';
import DiseaseLibraryScreen from './src/screens/DiseaseLibraryScreen';
import DrugDetailScreen from './src/screens/DrugDetailScreen';
import DrugLibraryScreen from './src/screens/DrugLibraryScreen';
import HomeScreen from './src/screens/HomeScreen';
import InteractionNetworkScreen from './src/screens/InteractionNetworkScreen';
import LoginScreen from './src/screens/LoginScreen';
import PredictScreen from './src/screens/PredictScreen';
import { COLORS } from './src/theme/colors';
import { useResponsiveLayout } from './src/utils/responsive';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabsNavigator({ navigation }) {
  const { user, initializing } = useAuth();
  const { updatePredictionContext } = usePredictionContext();
  const { isDesktopWeb } = useResponsiveLayout();
  const [activeTab, setActiveTab] = useState('Home');

  return (
    <View style={styles.flex}>
      <TopHeaderBar
        activeRoute={activeTab}
        onSelectRoute={(routeName) => navigation.navigate('MainTabs', { screen: routeName })}
        onPressHome={() => navigation.navigate('MainTabs', { screen: 'Home' })}
        onPressSignIn={() => navigation.navigate('Login')}
      />
      <Tab.Navigator
        screenListeners={{
          state: (e) => {
            const state = e.data?.state;
            const currentRoute = state?.routes?.[state.index]?.name;
            if (currentRoute) {
              setActiveTab(currentRoute);
              updatePredictionContext({ screen: `/${currentRoute.toLowerCase()}` });
            }
          },
        }}
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#10B981',
          tabBarInactiveTintColor: '#94A3B8',
          tabBarButtonTestID: `tab-${route.name.toLowerCase()}`,
          tabBarStyle: isDesktopWeb
            ? { display: 'none' }
            : {
                backgroundColor: COLORS.slate900,
                borderTopColor: COLORS.slate800,
                height: 64,
                paddingBottom: 8,
                paddingTop: 6,
              },
          tabBarLabelStyle: {
            fontSize: 10.5,
            fontWeight: '700',
          },
          tabBarIcon: ({ color, size }) => {
            let iconName = 'home-outline';
            if (route.name === 'Home') iconName = 'home-outline';
            else if (route.name === 'Predict') iconName = 'sparkles-outline';
            else if (route.name === 'Network') iconName = 'git-network-outline';
            else if (route.name === 'Drugs') iconName = 'medkit-outline';
            else if (route.name === 'Diseases') iconName = 'pulse-outline';
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
        <Tab.Screen name="Predict" options={{ title: 'Predict' }}>
          {(props) => (
            <ErrorBoundary>
              <ProtectedRoute
                loading={initializing}
                user={user}
                fallback={<PredictScreen {...props} />}
              >
                <PredictScreen {...props} />
              </ProtectedRoute>
            </ErrorBoundary>
          )}
        </Tab.Screen>
        <Tab.Screen name="Network" options={{ title: 'Network' }}>
          {(props) => (
            <ErrorBoundary>
              <InteractionNetworkScreen {...props} />
            </ErrorBoundary>
          )}
        </Tab.Screen>
        <Tab.Screen name="Drugs" component={DrugLibraryScreen} options={{ title: 'Drugs' }} />
        <Tab.Screen
          name="Diseases"
          component={DiseaseLibraryScreen}
          options={{ title: 'Diseases' }}
        />
      </Tab.Navigator>
    </View>
  );
}

function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="DrugDetail" component={DrugDetailScreen} />
      <Stack.Screen name="DiseaseDetail" component={DiseaseDetailScreen} />
      <Stack.Screen name="Chatbot" component={ChatbotScreen} />
      <Stack.Screen name="Admin" component={AdminScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PredictionProvider>
          <StatusBar style="dark" />
          <View style={styles.flex}>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
            <CapsuleBotLauncher />
          </View>
        </PredictionProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
