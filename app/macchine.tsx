import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { getMacchine, deleteMacchina } from '../src/services/api';
import { Macchina } from '../src/types';

export default function MacchineScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [macchine, setMacchine] = useState<Macchina[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMacchine = useCallback(async () => {
    try {
      const data = await getMacchine();
      setMacchine(data);
    } catch (error) {
      console.error('Error loading macchine:', error);
      Alert.alert(t('errore'), 'Impossibile caricare le macchine');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    loadMacchine();
  }, [loadMacchine]);

  const handleDelete = (macchina: Macchina) => {
    Alert.alert(
      t('conferma'),
      `${t('elimina')} ${macchina.nome}?`,
      [
        { text: t('annulla'), style: 'cancel' },
        {
          text: t('elimina'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMacchina(macchina.id);
              loadMacchine();
            } catch (error) {
              Alert.alert(t('errore'), 'Impossibile eliminare');
            }
          }
        }
      ]
    );
  };

  const getIconForType = (tipo: string): string => {
    const t = tipo.toLowerCase();
    if (t.includes('trattore') || t.includes('tractor')) return 'car-outline';
    if (t.includes('semin')) return 'leaf-outline';
    if (t.includes('erpice')) return 'grid-outline';
    if (t.includes('botte') || t.includes('diserb')) return 'water-outline';
    if (t.includes('trebbi') || t.includes('mieti')) return 'nutrition-outline';
    return 'construct-outline';
  };

  const renderItem = ({ item }: { item: Macchina }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={() => router.push({ pathname: '/macchina-form', params: { id: item.id } })}
    >
      <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name={getIconForType(item.tipo) as any} size={28} color="#fff" />
      </View>
      
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{item.nome}</Text>
        <Text style={[styles.cardType, { color: colors.textSecondary }]}>{item.tipo}</Text>
        
        <View style={styles.cardStats}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.statText, { color: colors.text }]}>
              {item.ore_totali?.toFixed(1) || 0} h
            </Text>
          </View>
          
          {item.manutenzioni?.length > 0 && (
            <View style={styles.statItem}>
              <Ionicons name="build-outline" size={16} color={colors.warning} />
              <Text style={[styles.statText, { color: colors.warning }]}>
                {item.manutenzioni.filter(m => !m.completata).length}
              </Text>
            </View>
          )}
          
          {item.guasti?.length > 0 && (
            <View style={styles.statItem}>
              <Ionicons name="warning-outline" size={16} color={colors.error} />
              <Text style={[styles.statText, { color: colors.error }]}>
                {item.guasti.filter(g => !g.risolto).length}
              </Text>
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.deleteButton, { backgroundColor: colors.error }]}
        onPress={() => handleDelete(item)}
      >
        <Ionicons name="trash" size={18} color="#fff" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={macchine}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadMacchine();
            }}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="construct-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {loading ? t('caricamento') : t('nessun_risultato')}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/macchina-form')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  iconContainer: {
    width: 64,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    padding: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardType: {
    fontSize: 13,
    marginTop: 2,
  },
  cardStats: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 13,
    fontWeight: '500',
  },
  deleteButton: {
    width: 44,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
});
