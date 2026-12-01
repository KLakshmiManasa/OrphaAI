import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { AuthGate, Panel } from '../components/CommonUI';
import { COLORS } from '../theme/colors';

export default function AdminScreen({ navigation }) {
  const { user } = useAuth();
  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} testID="admin-screen">
        <Panel>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.desc}>
            Dataset sync endpoints are available for PubChem, ChEMBL, Open Targets, GEO, and
            related sources. Full DrugBank/OMIM syncing requires credentials or licensing.
          </Text>
        </Panel>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.navy, marginBottom: 8 },
  desc: { fontSize: 14.5, color: COLORS.gray600, lineHeight: 22 },
});
