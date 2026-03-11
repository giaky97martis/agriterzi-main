import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  RefreshControl,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { getLavoriFatti, deleteLavoroFatto, duplicaLavoro, updateLavoroFatto } from '../src/services/api';
import { LavoroFatto } from '../src/types';

export default function LavoriFattiScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [lavori, setLavori] = useState<LavoroFatto[]>([]);
  const [filteredLavori, setFilteredLavori] = useState<LavoroFatto[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLavori = useCallback(async () => {
    try {
      const data = await getLavoriFatti();
      setLavori(data);
      setFilteredLavori(data);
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

  useEffect(() => {
    if (search) {
      const filtered = lavori.filter(l =>
        l.cliente_nome?.toLowerCase().includes(search.toLowerCase()) ||
        l.tipo_lavorazione?.toLowerCase().includes(search.toLowerCase()) ||
        l.localita?.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredLavori(filtered);
    } else {
      setFilteredLavori(lavori);
    }
  }, [search, lavori]);

  const handleDelete = (lavoro: LavoroFatto) => {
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
              await deleteLavoroFatto(lavoro.id);
              loadLavori();
            } catch (error) {
              Alert.alert(t('errore'), 'Impossibile eliminare il lavoro');
            }
          }
        }
      ]
    );
  };

  const handleDuplicate = async (lavoro: LavoroFatto) => {
    try {
      const duplicated = await duplicaLavoro(lavoro.id);
      Alert.alert(t('successo'), 'Lavoro duplicato');
      router.push({ pathname: '/lavoro-fatto-form', params: { id: duplicated.id } });
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile duplicare il lavoro');
    }
  };

  const togglePagamento = async (lavoro: LavoroFatto) => {
    try {
      const newStatus = lavoro.stato_pagamento === 'pagato' ? 'non_pagato' : 'pagato';
      await updateLavoroFatto(lavoro.id, {
        ...lavoro,
        stato_pagamento: newStatus,
        data_pagamento: newStatus === 'pagato' ? new Date().toISOString().split('T')[0] : undefined
      });
      loadLavori();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile aggiornare lo stato');
    }
  };

  const formatCurrency = (value?: number) => {
    if (!value) return '-';
    return `€ ${value.toFixed(2)}`;
  };

  const renderItem = ({ item }: { item: LavoroFatto }) => {
    const totale = item.prezzo_finale || item.totale_calcolato;
    const isPagato = item.stato_pagamento === 'pagato';

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => router.push({ pathname: '/lavoro-fatto-form', params: { id: item.id } })}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{item.tipo_lavorazione}</Text>
              <TouchableOpacity
                style={[styles.statusBadge, { backgroundColor: isPagato ? colors.success : colors.warning }]}
                onPress={() => togglePagamento(item)}
              >
                <Ionicons name={isPagato ? 'checkmark-circle' : 'time'} size={14} color="#fff" />
                <Text style={styles.statusText}>
                  {isPagato ? t('pagato') : t('non_pagato')}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.cardDate, { color: colors.textSecondary }]}>{item.data}</Text>
          </View>
          
          <Text style={[styles.clientName, { color: colors.textSecondary }]}>
            {item.cliente_nome}
          </Text>
          
          <View style={styles.cardDetails}>
            <View style={styles.detailRow}>
              {item.localita && (
                <View style={styles.detailItem}>
                  <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                  <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                    {item.localita}
                  </Text>
                </View>
              )}
            </View>
            
            <View style={styles.detailRow}>
              {item.ettari && (
                <View style={styles.detailItem}>
                  <Ionicons name="resize-outline" size={14} color={colors.textSecondary} />
                  <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                    {item.ettari} ha
                  </Text>
                </View>
              )}
              {item.ore && (
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                  <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                    {item.ore} h
                  </Text>
                </View>
              )}
              {totale && (
                <View style={styles.detailItem}>
                  <Text style={[styles.priceText, { color: colors.primary }]}>
                    {formatCurrency(totale)}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => handleDuplicate(item)}
          >
            <Ionicons name="copy" size={18} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.error }]}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={t('cerca')}
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredLavori}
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
            <Ionicons name="checkmark-done-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {loading ? t('caricamento') : t('nessun_risultato')}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/nuovo-lavoro')}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardContent: {
    flex: 1,
    padding: 16,
  },
  cardHeader: {
    marginBottom: 4,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  cardDate: {
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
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
    marginTop: 4,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    marginLeft: 4,
    fontSize: 13,
  },
  priceText: {
    fontSize: 15,
    fontWeight: '600',
  },
  cardActions: {
    justifyContent: 'center',
    padding: 8,
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
