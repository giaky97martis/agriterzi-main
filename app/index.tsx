import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { useEffect } from 'react';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface MenuItem {
  title: string;
  key: string;
  icon: IconName;
  route: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const { colors, t, loadSettings } = useAppStore();

  useEffect(() => {
    loadSettings();
  }, []);

  const menuItems: MenuItem[] = [
    { title: t('menu_lavori_da_fare'), key: 'lavori_da_fare', icon: 'clipboard-outline', route: '/lavori-da-fare' },
    { title: t('menu_nuovo_lavoro'), key: 'nuovo_lavoro', icon: 'add-circle-outline', route: '/nuovo-lavoro' },
    { title: t('menu_nuovo_lavoro_vocale'), key: 'nuovo_vocale', icon: 'mic-outline', route: '/nuovo-lavoro-vocale' },
    { title: t('menu_lavori_fatti'), key: 'lavori_fatti', icon: 'checkmark-done-outline', route: '/lavori-fatti' },
    { title: t('menu_clienti'), key: 'clienti', icon: 'people-outline', route: '/clienti' },
    { title: t('menu_campi'), key: 'campi', icon: 'map-outline', route: '/campi' },
    { title: t('menu_macchine'), key: 'macchine', icon: 'construct-outline', route: '/macchine' },
    { title: t('menu_statistiche'), key: 'statistiche', icon: 'stats-chart-outline', route: '/statistiche' },
    { title: t('menu_ricerca'), key: 'ricerca', icon: 'search-outline', route: '/ricerca' },
    { title: t('menu_importa'), key: 'importa', icon: 'cloud-upload-outline', route: '/importa' },
    { title: t('menu_impostazioni'), key: 'impostazioni', icon: 'settings-outline', route: '/impostazioni' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Ionicons name="leaf" size={32} color="#fff" />
        <Text style={styles.headerTitle}>AgriTerzi</Text>
        <Text style={styles.headerSubtitle}>Gestione Conto Terzi</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.grid}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.menuItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name={item.icon} size={28} color="#fff" />
              </View>
              <Text style={[styles.menuText, { color: colors.text }]} numberOfLines={2}>
                {item.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  menuItem: {
    width: '48%',
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  menuText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
