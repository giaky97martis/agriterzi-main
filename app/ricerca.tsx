import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { getLavoriFatti, getDebitori } from '../src/services/api';
import { LavoroFatto, Debitore } from '../src/types';

export default function RicercaScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [activeTab, setActiveTab] = useState<'search' | 'debitori'>('search');
  const [search, setSearch] = useState('');
  const [lavori, setLavori] = useState<LavoroFatto[]>([]);
  const [filteredLavori, setFilteredLavori] = useState<LavoroFatto[]>([]);
  const [debitori, setDebitori] = useState<Debitore[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [lavoriData, debitoriData] = await Promise.all([
        getLavoriFatti(),
        getDebitori()
      ]);
      setLavori(lavoriData);
      setFilteredLavori(lavoriData);
      setDebitori(debitoriData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    filterLavori();
  }, [search, lavori]);

  const filterLavori = () => {
    if (!search.trim()) {
      setFilteredLavori(lavori);
      return;
    }

    const searchLower = search.toLowerCase();
    let filtered = lavori;

    // Check for numeric operators
    if (search.startsWith('>')) {
      const num = parseFloat(search.substring(1));
      if (!isNaN(num)) {
        filtered = lavori.filter(l =>
          (l.ettari && l.ettari > num) ||
          (l.ore && l.ore > num) ||
          ((l.prezzo_finale || l.totale_calcolato || 0) > num)
        );
      }
    } else if (search.startsWith('<')) {
      const num = parseFloat(search.substring(1));
      if (!isNaN(num)) {
        filtered = lavori.filter(l =>
          (l.ettari && l.ettari < num) ||
          (l.ore && l.ore < num) ||
          ((l.prezzo_finale || l.totale_calcolato || 0) < num)
        );
      }
    } else {
      filtered = lavori.filter(l =>
        l.cliente_nome?.toLowerCase().includes(searchLower) ||
        l.tipo_lavorazione?.toLowerCase().includes(searchLower) ||
        l.localita?.toLowerCase().includes(searchLower) ||
        l.operatore?.toLowerCase().includes(searchLower) ||
        l.data?.includes(searchLower)
      );
    }

    setFilteredLavori(filtered);
  };

  const formatCurrency = (value?: number) => {
    if (!value) return '-';
    return `€ ${value.toFixed(2)}`;
  };

  const renderLavoroItem = ({ item }: { item: LavoroFatto }) => (
    <TouchableOpacity
      style={[styles.lavoroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={() => router.push({ pathname: '/lavoro-fatto-form', params: { id: item.id } })}
    >
      <View style={styles.lavoroHeader}>
        <Text style={[styles.lavoroType, { color: colors.text }]}>{item.tipo_lavorazione}</Text>
        <Text style={[styles.lavoroDate, { color: colors.textSecondary }]}>{item.data}</Text>
      </View>
      <Text style={[styles.lavoroClient, { color: colors.textSecondary }]}>{item.cliente_nome}</Text>
      <View style={styles.lavoroDetails}>
        {item.ettari && <Text style={[styles.lavoroDetail, { color: colors.text }]}>{item.ettari} ha</Text>}
        {item.ore && <Text style={[styles.lavoroDetail, { color: colors.text }]}>{item.ore} h</Text>}
        <Text style={[styles.lavoroPrice, { color: colors.primary }]}>
          {formatCurrency(item.prezzo_finale || item.totale_calcolato)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderDebitoreItem = ({ item }: { item: Debitore }) => (
    <View style={[styles.debitoreCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.debitoreHeader}>
        <View style={[styles.debitoreIcon, { backgroundColor: colors.warning }]}>
          <Ionicons name="person" size={20} color="#fff" />
        </View>
        <View style={styles.debitoreInfo}>
          <Text style={[styles.debitoreName, { color: colors.text }]}>{item.cliente_nome}</Text>
          <Text style={[styles.debitoreCount, { color: colors.textSecondary }]}>
            {item.lavori.length} lavori non pagati
          </Text>
        </View>
        <Text style={[styles.debitoreTotal, { color: colors.error }]}>
          {formatCurrency(item.totale_dovuto)}
        </Text>
      </View>
      <View style={styles.debitoreLavori}>
        {item.lavori.map((l, i) => (
          <TouchableOpacity
            key={l.id}
            style={[styles.debitoreLavoro, { borderBottomColor: colors.border }]}
            onPress={() => router.push({ pathname: '/lavoro-fatto-form', params: { id: l.id } })}
          >
            <View>
              <Text style={[styles.debitoreDate, { color: colors.textSecondary }]}>{l.data}</Text>
              <Text style={[styles.debitoreTipo, { color: colors.text }]}>{l.tipo_lavorazione}</Text>
            </View>
            <Text style={[styles.debitoreImporto, { color: colors.warning }]}>
              {formatCurrency(l.importo)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tabs */}
      <View style={[styles.tabs, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'search' && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab('search')}
        >
          <Ionicons
            name="search"
            size={20}
            color={activeTab === 'search' ? '#fff' : colors.textSecondary}
          />
          <Text style={[styles.tabText, { color: activeTab === 'search' ? '#fff' : colors.textSecondary }]}>
            {t('cerca')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'debitori' && { backgroundColor: colors.warning }]}
          onPress={() => setActiveTab('debitori')}
        >
          <Ionicons
            name="alert-circle"
            size={20}
            color={activeTab === 'debitori' ? '#fff' : colors.textSecondary}
          />
          <Text style={[styles.tabText, { color: activeTab === 'debitori' ? '#fff' : colors.textSecondary }]}>
            {t('debitori')} ({debitori.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'search' ? (
        <>
          {/* Search Box */}
          <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Cerca cliente, data, lavorazione..."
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

          {/* Search Tips */}
          <View style={styles.tips}>
            <Text style={[styles.tipText, { color: colors.textSecondary }]}>
              Usa ">10" per cercare valori maggiori di 10, "{'<'}500" per valori minori
            </Text>
          </View>

          <FlatList
            data={filteredLavori}
            renderItem={renderLavoroItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {loading ? t('caricamento') : t('nessun_risultato')}
                </Text>
              </View>
            }
          />
        </>
      ) : (
        <FlatList
          data={debitori}
          renderItem={renderDebitoreItem}
          keyExtractor={item => item.cliente_id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="checkmark-circle" size={48} color={colors.success} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Nessun debitore
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabs: {
    flexDirection: 'row',
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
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
  tips: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tipText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  lavoroCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  lavoroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lavoroType: {
    fontSize: 15,
    fontWeight: '600',
  },
  lavoroDate: {
    fontSize: 13,
  },
  lavoroClient: {
    fontSize: 14,
    marginTop: 4,
  },
  lavoroDetails: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 12,
  },
  lavoroDetail: {
    fontSize: 14,
  },
  lavoroPrice: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 'auto',
  },
  debitoreCard: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  debitoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  debitoreIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  debitoreInfo: {
    flex: 1,
    marginLeft: 12,
  },
  debitoreName: {
    fontSize: 16,
    fontWeight: '600',
  },
  debitoreCount: {
    fontSize: 13,
    marginTop: 2,
  },
  debitoreTotal: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  debitoreLavori: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  debitoreLavoro: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
  },
  debitoreDate: {
    fontSize: 12,
  },
  debitoreTipo: {
    fontSize: 14,
  },
  debitoreImporto: {
    fontSize: 15,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
  },
});
