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
import { getCampi, deleteCampo } from '../src/services/api';
import { Campo } from '../src/types';

export default function CampiScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [campi, setCampi] = useState<Campo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCampi = useCallback(async () => {
    try {
      const data = await getCampi();
      setCampi(data);
    } catch (error) {
      console.error('Error loading campi:', error);
      Alert.alert(t('errore'), 'Impossibile caricare i campi');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    loadCampi();
  }, [loadCampi]);

  const handleDelete = (campo: Campo) => {
    Alert.alert(
      t('conferma'),
      `${t('elimina')} ${campo.nome}?`,
      [
        { text: t('annulla'), style: 'cancel' },
        {
          text: t('elimina'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCampo(campo.id);
              loadCampi();
            } catch (error) {
              Alert.alert(t('errore'), 'Impossibile eliminare');
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: Campo }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={() => router.push({ pathname: '/campo-form', params: { id: item.id } })}
    >
      <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name="map" size={24} color="#fff" />
      </View>
      
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{item.nome}</Text>
        {item.localita && (
          <Text style={[styles.cardLocation, { color: colors.textSecondary }]}>
            {item.localita}
          </Text>
        )}
        
        <View style={styles.cardDetails}>
          {item.superficie_ettari && (
            <View style={styles.detailItem}>
              <Ionicons name="resize-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                {item.superficie_ettari} ha
              </Text>
            </View>
          )}
          {item.coordinate_gps && (
            <View style={styles.detailItem}>
              <Ionicons name="location" size={14} color={colors.success} />
              <Text style={[styles.detailText, { color: colors.success }]}>GPS</Text>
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
        data={campi}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadCampi();
            }}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="map-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {loading ? t('caricamento') : t('nessun_risultato')}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/campo-form')}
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
    width: 56,
    height: 72,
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
  cardLocation: {
    fontSize: 13,
    marginTop: 2,
  },
  cardDetails: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 13,
  },
  deleteButton: {
    width: 44,
    height: 72,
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
