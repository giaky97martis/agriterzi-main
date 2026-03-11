import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { getStatistiche } from '../src/services/api';
import { Statistiche } from '../src/types';

export default function StatisticheScreen() {
  const { colors, t } = useAppStore();
  const [stats, setStats] = useState<Statistiche | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dataDa, setDataDa] = useState('');
  const [dataA, setDataA] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const loadStats = async () => {
    try {
      const params: any = {};
      if (dataDa) params.data_da = dataDa;
      if (dataA) params.data_a = dataA;
      const data = await getStatistiche(params);
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const applyFilters = () => {
    setLoading(true);
    loadStats();
    setShowFilters(false);
  };

  const clearFilters = () => {
    setDataDa('');
    setDataA('');
    setLoading(true);
    loadStats();
    setShowFilters(false);
  };

  const formatCurrency = (value?: number) => {
    if (!value) return '€ 0.00';
    return `€ ${value.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const StatCard = ({ title, value, icon, color }: { title: string; value: string | number; icon: string; color: string }) => (
    <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: color }]}>
        <Ionicons name={icon as any} size={24} color="#fff" />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statTitle, { color: colors.textSecondary }]}>{title}</Text>
    </View>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadStats();
          }}
          colors={[colors.primary]}
        />
      }
    >
      {/* Filters Toggle */}
      <TouchableOpacity
        style={[styles.filterToggle, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => setShowFilters(!showFilters)}
      >
        <Ionicons name="filter" size={20} color={colors.primary} />
        <Text style={[styles.filterToggleText, { color: colors.text }]}>Filtra per periodo</Text>
        <Ionicons name={showFilters ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textSecondary} />
      </TouchableOpacity>

      {showFilters && (
        <View style={[styles.filtersContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.filterRow}>
            <View style={styles.filterInput}>
              <Text style={[styles.filterLabel, { color: colors.textSecondary }]}>Da</Text>
              <TextInput
                style={[styles.filterTextInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                value={dataDa}
                onChangeText={setDataDa}
                placeholder="AAAA-MM-GG"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            <View style={styles.filterInput}>
              <Text style={[styles.filterLabel, { color: colors.textSecondary }]}>A</Text>
              <TextInput
                style={[styles.filterTextInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                value={dataA}
                onChangeText={setDataA}
                placeholder="AAAA-MM-GG"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[styles.filterButton, { borderColor: colors.border }]}
              onPress={clearFilters}
            >
              <Text style={{ color: colors.text }}>Pulisci</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, { backgroundColor: colors.primary }]}
              onPress={applyFilters}
            >
              <Text style={{ color: '#fff' }}>Applica</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {loading ? (
        <View style={styles.loading}>
          <Text style={{ color: colors.textSecondary }}>{t('caricamento')}</Text>
        </View>
      ) : stats && (
        <>
          {/* Main Stats Grid */}
          <View style={styles.statsGrid}>
            <StatCard
              title={t('totale_lavori')}
              value={stats.totale_lavori}
              icon="checkmark-done"
              color={colors.primary}
            />
            <StatCard
              title={t('totale_ettari')}
              value={`${stats.totale_ettari} ha`}
              icon="resize"
              color={colors.primaryLight}
            />
            <StatCard
              title={t('totale_ore')}
              value={`${stats.totale_ore} h`}
              icon="time"
              color="#FF9800"
            />
            <StatCard
              title={t('totale_fatturato')}
              value={formatCurrency(stats.totale_fatturato)}
              icon="cash"
              color="#4CAF50"
            />
          </View>

          {/* Payment Summary */}
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Riepilogo Pagamenti</Text>
            <View style={styles.paymentRow}>
              <View style={styles.paymentItem}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                <Text style={[styles.paymentLabel, { color: colors.textSecondary }]}>{t('totale_pagato')}</Text>
                <Text style={[styles.paymentValue, { color: colors.success }]}>
                  {formatCurrency(stats.totale_pagato)}
                </Text>
              </View>
              <View style={styles.paymentItem}>
                <Ionicons name="time" size={20} color={colors.warning} />
                <Text style={[styles.paymentLabel, { color: colors.textSecondary }]}>{t('totale_non_pagato')}</Text>
                <Text style={[styles.paymentValue, { color: colors.warning }]}>
                  {formatCurrency(stats.totale_non_pagato)}
                </Text>
              </View>
            </View>
          </View>

          {/* Per Cliente */}
          {stats.per_cliente.length > 0 && (
            <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('per_cliente')}</Text>
              {stats.per_cliente.slice(0, 5).map((c, i) => (
                <View key={i} style={[styles.listItem, { borderBottomColor: colors.border }]}>
                  <View style={styles.listItemInfo}>
                    <Text style={[styles.listItemTitle, { color: colors.text }]}>{c.nome}</Text>
                    <Text style={[styles.listItemSub, { color: colors.textSecondary }]}>
                      {c.lavori} lavori · {c.ettari} ha · {c.ore} h
                    </Text>
                  </View>
                  <Text style={[styles.listItemValue, { color: colors.primary }]}>
                    {formatCurrency(c.fatturato)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Per Lavorazione */}
          {stats.per_lavorazione.length > 0 && (
            <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('per_lavorazione')}</Text>
              {stats.per_lavorazione.slice(0, 5).map((l, i) => (
                <View key={i} style={[styles.listItem, { borderBottomColor: colors.border }]}>
                  <View style={styles.listItemInfo}>
                    <Text style={[styles.listItemTitle, { color: colors.text }]}>{l.tipo}</Text>
                    <Text style={[styles.listItemSub, { color: colors.textSecondary }]}>
                      {l.lavori} lavori · {l.ettari} ha
                    </Text>
                  </View>
                  <Text style={[styles.listItemValue, { color: colors.primary }]}>
                    {formatCurrency(l.fatturato)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    marginBottom: 0,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  filterToggleText: {
    flex: 1,
    fontSize: 16,
  },
  filtersContainer: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
  },
  filterInput: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  filterTextInput: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    fontSize: 14,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  filterButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  loading: {
    padding: 40,
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statTitle: {
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 16,
  },
  paymentItem: {
    flex: 1,
    alignItems: 'center',
  },
  paymentLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  paymentValue: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  listItemInfo: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  listItemSub: {
    fontSize: 13,
    marginTop: 2,
  },
  listItemValue: {
    fontSize: 16,
    fontWeight: '600',
  },
});
