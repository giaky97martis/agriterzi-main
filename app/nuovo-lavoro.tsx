import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAppStore } from '../src/store/appStore';
import {
  createLavoroFatto,
  getClienti,
  getTipiLavorazione,
  getMacchine
} from '../src/services/api';
import { Cliente, TipoLavorazione, Macchina } from '../src/types';

export default function NuovoLavoroScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [clienti, setClienti] = useState<Cliente[]>([]);
  const [tipiLavorazione, setTipiLavorazione] = useState<TipoLavorazione[]>([]);
  const [macchine, setMacchine] = useState<Macchina[]>([]);
  const [showClientePicker, setShowClientePicker] = useState(false);
  const [showTipoPicker, setShowTipoPicker] = useState(false);

  const [form, setForm] = useState({
    cliente_id: '',
    cliente_nome: '',
    data: new Date().toISOString().split('T')[0],
    tipo_lavorazione: '',
    localita: '',
    ettari: '',
    ore: '',
    prezzo_ettaro: '',
    prezzo_ora: '',
    totale_calcolato: '',
    prezzo_finale: '',
    operatore: '',
    note: '',
    coordinate_gps: null as { lat: number; lng: number } | null
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    calculateTotal();
  }, [form.ettari, form.ore, form.prezzo_ettaro, form.prezzo_ora]);

  const loadData = async () => {
    try {
      const [clientiData, tipiData, macchineData] = await Promise.all([
        getClienti(),
        getTipiLavorazione(),
        getMacchine()
      ]);
      setClienti(clientiData);
      setTipiLavorazione(tipiData);
      setMacchine(macchineData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const calculateTotal = () => {
    let total = 0;
    const ettari = parseFloat(form.ettari) || 0;
    const ore = parseFloat(form.ore) || 0;
    const prezzoEttaro = parseFloat(form.prezzo_ettaro) || 0;
    const prezzoOra = parseFloat(form.prezzo_ora) || 0;

    if (ettari > 0 && prezzoEttaro > 0) {
      total += ettari * prezzoEttaro;
    }
    if (ore > 0 && prezzoOra > 0) {
      total += ore * prezzoOra;
    }

    if (total > 0) {
      setForm(prev => ({ ...prev, totale_calcolato: total.toFixed(2) }));
    }
  };

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('errore'), 'Permesso posizione negato');
      return;
    }

    try {
      const location = await Location.getCurrentPositionAsync({});
      setForm(prev => ({
        ...prev,
        coordinate_gps: {
          lat: location.coords.latitude,
          lng: location.coords.longitude
        }
      }));
      Alert.alert(t('successo'), 'Posizione GPS salvata');
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile ottenere la posizione');
    }
  };

  const handleSave = async () => {
    if (!form.cliente_id) {
      Alert.alert(t('errore'), 'Seleziona un cliente');
      return;
    }
    if (!form.tipo_lavorazione) {
      Alert.alert(t('errore'), 'Seleziona un tipo di lavorazione');
      return;
    }

    try {
      setLoading(true);
      const data = {
        cliente_id: form.cliente_id,
        cliente_nome: form.cliente_nome,
        data: form.data,
        tipo_lavorazione: form.tipo_lavorazione,
        localita: form.localita || undefined,
        ettari: form.ettari ? parseFloat(form.ettari) : undefined,
        ore: form.ore ? parseFloat(form.ore) : undefined,
        prezzo_ettaro: form.prezzo_ettaro ? parseFloat(form.prezzo_ettaro) : undefined,
        prezzo_ora: form.prezzo_ora ? parseFloat(form.prezzo_ora) : undefined,
        totale_calcolato: form.totale_calcolato ? parseFloat(form.totale_calcolato) : undefined,
        prezzo_finale: form.prezzo_finale ? parseFloat(form.prezzo_finale) : undefined,
        stato_pagamento: 'non_pagato',
        operatore: form.operatore || undefined,
        note: form.note || undefined,
        coordinate_gps: form.coordinate_gps || undefined
      };

      await createLavoroFatto(data);
      Alert.alert(t('successo'), 'Lavoro salvato!');
      router.back();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile salvare il lavoro');
    } finally {
      setLoading(false);
    }
  };

  const renderPicker = (
    visible: boolean,
    onClose: () => void,
    data: any[],
    onSelect: (item: any) => void,
    keyExtractor: (item: any) => string,
    labelExtractor: (item: any) => string,
    title: string
  ) => (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={data}
            keyExtractor={keyExtractor}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.pickerItem, { borderBottomColor: colors.border }]}
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
              >
                <Text style={[styles.pickerItemText, { color: colors.text }]}>
                  {labelExtractor(item)}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Quick Info Header */}
        <View style={[styles.quickHeader, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="flash" size={24} color="#fff" />
          <Text style={styles.quickHeaderText}>Inserimento Rapido Lavoro</Text>
        </View>

        {/* Cliente */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('cliente')} *</Text>
          <TouchableOpacity
            style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowClientePicker(true)}
          >
            <Ionicons name="people-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.pickerButtonText, { color: form.cliente_nome ? colors.text : colors.textSecondary }]}>
              {form.cliente_nome || 'Seleziona cliente'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Data */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('data')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.data}
              onChangeText={(v) => setForm(prev => ({ ...prev, data: v }))}
              placeholder="AAAA-MM-GG"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Tipo Lavorazione */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('tipo_lavoro')} *</Text>
          <TouchableOpacity
            style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowTipoPicker(true)}
          >
            <Ionicons name="construct-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.pickerButtonText, { color: form.tipo_lavorazione ? colors.text : colors.textSecondary }]}>
              {form.tipo_lavorazione || 'Seleziona tipo'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Località con GPS */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('localita')}</Text>
          <View style={styles.locationRow}>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border, flex: 1 }]}>
              <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={form.localita}
                onChangeText={(v) => setForm(prev => ({ ...prev, localita: v }))}
                placeholder="Campo / Località"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            <TouchableOpacity
              style={[styles.gpsButton, { backgroundColor: form.coordinate_gps ? colors.success : colors.primaryLight }]}
              onPress={getLocation}
            >
              <Ionicons name="navigate" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          {form.coordinate_gps && (
            <Text style={[styles.gpsCoords, { color: colors.success }]}>
              GPS: {form.coordinate_gps.lat.toFixed(5)}, {form.coordinate_gps.lng.toFixed(5)}
            </Text>
          )}
        </View>

        {/* Ettari e Ore */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('ettari')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text, textAlign: 'center' }]}
                value={form.ettari}
                onChangeText={(v) => setForm(prev => ({ ...prev, ettari: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
              <Text style={[styles.unitText, { color: colors.textSecondary }]}>ha</Text>
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('ore')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text, textAlign: 'center' }]}
                value={form.ore}
                onChangeText={(v) => setForm(prev => ({ ...prev, ore: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
              <Text style={[styles.unitText, { color: colors.textSecondary }]}>h</Text>
            </View>
          </View>
        </View>

        {/* Prezzi */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>€/ha</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text, textAlign: 'center' }]}
                value={form.prezzo_ettaro}
                onChangeText={(v) => setForm(prev => ({ ...prev, prezzo_ettaro: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>€/ora</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text, textAlign: 'center' }]}
                value={form.prezzo_ora}
                onChangeText={(v) => setForm(prev => ({ ...prev, prezzo_ora: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
        </View>

        {/* Totale */}
        <View style={[styles.totalBox, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>{t('totale')}</Text>
          <Text style={[styles.totalValue, { color: colors.primary }]}>
            € {form.totale_calcolato || '0.00'}
          </Text>
        </View>

        {/* Prezzo Finale (opzionale) */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('prezzo_finale')} (manuale)</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ color: colors.textSecondary }}>€</Text>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.prezzo_finale}
              onChangeText={(v) => setForm(prev => ({ ...prev, prezzo_finale: v }))}
              keyboardType="numeric"
              placeholder="Lascia vuoto per usare il totale calcolato"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Note */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('note')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, styles.multilineInput, { color: colors.text }]}
              value={form.note}
              onChangeText={(v) => setForm(prev => ({ ...prev, note: v }))}
              multiline
              numberOfLines={2}
              placeholder="Note..."
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton, { borderColor: colors.border }]}
          onPress={() => router.back()}
        >
          <Text style={[styles.buttonText, { color: colors.text }]}>{t('annulla')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          disabled={loading}
        >
          <Ionicons name="checkmark" size={20} color="#fff" />
          <Text style={[styles.buttonText, { color: '#fff' }]}>
            {loading ? t('caricamento') : t('salva')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      {renderPicker(
        showClientePicker,
        () => setShowClientePicker(false),
        clienti,
        (item) => setForm(prev => ({ ...prev, cliente_id: item.id, cliente_nome: item.nome_azienda })),
        (item) => item.id,
        (item) => item.nome_azienda,
        t('cliente')
      )}

      {renderPicker(
        showTipoPicker,
        () => setShowTipoPicker(false),
        tipiLavorazione,
        (item) => setForm(prev => ({ ...prev, tipo_lavorazione: item.nome })),
        (item) => item.id,
        (item) => item.nome,
        t('tipo_lavoro')
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  quickHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  quickHeaderText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
    marginLeft: 8,
  },
  multilineInput: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  unitText: {
    fontSize: 14,
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
  },
  locationRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gpsButton: {
    width: 52,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gpsCoords: {
    fontSize: 12,
    marginTop: 4,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  pickerButtonText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  cancelButton: {
    borderWidth: 1,
  },
  saveButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '70%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  pickerItem: {
    padding: 16,
    borderBottomWidth: 1,
  },
  pickerItemText: {
    fontSize: 16,
  },
});
