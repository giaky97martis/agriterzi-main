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
import { getLavoriDaFare, deleteLavoroDaFare } from '../src/services/api';
import { LavoroDaFare } from '../src/types';

const prioritaColors: Record<string, string> = {
  bassa: '#4CAF50',
  media: '#FF9800',
  alta: '#F44336',
  urgente: '#9C27B0'
};

export default function LavoriDaFareScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [lavori, setLavori] = useState<LavoroDaFare[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLavori = useCallback(async () => {
    try {
      const data = await getLavoriDaFare();
      setLavori(data);
    } catch (error) {
      console.error('Error loading lavori:', error);
      Alert.alert(t('errore'), 'Impossibile caricare i lavori');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    loadLavori();
  }, [loadLavori]);

  const handleDelete = (lavoro: LavoroDaFare) => {
    Alert.alert(
      t('conferma'),
      `${t('elimina')} questo lavoro?`,
      [
        { text: t('annulla'), style: 'cancel' },
        {
          text: t('elimina'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteLavoroDaFare(lavoro.id);
              loadLavori();
            } catch (error) {
              Alert.alert(t('errore'), 'Impossibile eliminare il lavoro');
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: LavoroDaFare }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={() => router.push({ pathname: '/lavoro-da-fare-form', params: { id: item.id } })}
    >
      <View style={[styles.priorityIndicator, { backgroundColor: prioritaColors[item.priorita] || colors.primary }]} />
      
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{item.tipo_lavoro}</Text>
          <View style={[styles.priorityBadge, { backgroundColor: prioritaColors[item.priorita] || colors.primary }]}>
            <Text style={styles.priorityText}>
              {t(`priorita_${item.priorita}`)}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.clientName, { color: colors.textSecondary }]}>
          {item.cliente_nome}
        </Text>
        
        <View style={styles.cardDetails}>
          {item.localita && (
            <View style={styles.detailRow}>
              <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                {item.localita}
              </Text>
            </View>
          )}
          
          <View style={styles.detailRow}>
            {item.ettari_stimati && (
              <View style={styles.detailItem}>
                <Ionicons name="resize-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {item.ettari_stimati} ha
                </Text>
              </View>
            )}
            {item.ore_previste && (
              <View style={styles.detailItem}>
                <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {item.ore_previste} h
                </Text>
              </View>
            )}
            {item.data_richiesta && (
              <View style={styles.detailItem}>
                <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {item.data_richiesta}
                </Text>
              </View>
            )}
          </View>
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
        data={lavori}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadLavori();
            }}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="clipboard-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {loading ? t('caricamento') : t('nessun_risultato')}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/lavoro-da-fare-form')}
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
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  priorityIndicator: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  priorityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  clientName: {
    fontSize: 14,
    marginTop: 4,
  },
  cardDetails: {
    marginTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    marginLeft: 4,
    fontSize: 13,
  },
  deleteButton: {
    width: 44,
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
