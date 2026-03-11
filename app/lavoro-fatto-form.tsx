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
  FlatList,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useAppStore } from '../src/store/appStore';
import {
  getLavoroFatto,
  createLavoroFatto,
  updateLavoroFatto,
  completaLavoro,
  getClienti,
  getTipiLavorazione,
  getMacchine,
  deleteLavoroDaFare
} from '../src/services/api';
import { Cliente, TipoLavorazione, Macchina } from '../src/types';

export default function LavoroFattoFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    fromTodo?: string;
    cliente_id?: string;
    cliente_nome?: string;
    tipo_lavorazione?: string;
    localita?: string;
    ettari?: string;
    ore?: string;
  }>();
  const { colors, t } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [clienti, setClienti] = useState<Cliente[]>([]);
  const [tipiLavorazione, setTipiLavorazione] = useState<TipoLavorazione[]>([]);
  const [macchine, setMacchine] = useState<Macchina[]>([]);
  const [showClientePicker, setShowClientePicker] = useState(false);
  const [showTipoPicker, setShowTipoPicker] = useState(false);
  const [showTrattorePicker, setShowTrattorePicker] = useState(false);
  const [showAttrezzoPicker, setShowAttrezzoPicker] = useState(false);

  const [form, setForm] = useState({
    cliente_id: '',
    cliente_nome: '',
    data: new Date().toISOString().split('T')[0],
    tipo_lavorazione: '',
    localita: '',
    ettari: '',
    ore: '',
    trattore_id: '',
    trattore_nome: '',
    attrezzo_id: '',
    attrezzo_nome: '',
    prezzo_ettaro: '',
    prezzo_ora: '',
    totale_calcolato: '',
    prezzo_finale: '',
    stato_pagamento: 'non_pagato',
    data_pagamento: '',
    operatore: '',
    note: '',
    foto: '',
    coordinate_gps: null as { lat: number; lng: number } | null
  });

  useEffect(() => {
    loadData();
    if (params.id) {
      loadLavoro(params.id);
    } else if (params.fromTodo) {
      // Pre-fill from todo job
      setForm(prev => ({
        ...prev,
        cliente_id: params.cliente_id || '',
        cliente_nome: params.cliente_nome || '',
        tipo_lavorazione: params.tipo_lavorazione || '',
        localita: params.localita || '',
        ettari: params.ettari || '',
        ore: params.ore || ''
      }));
    }
  }, [params.id, params.fromTodo]);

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

  const loadLavoro = async (id: string) => {
    try {
      setLoading(true);
      const lavoro = await getLavoroFatto(id);
      setForm({
        cliente_id: lavoro.cliente_id || '',
        cliente_nome: lavoro.cliente_nome || '',
        data: lavoro.data || '',
        tipo_lavorazione: lavoro.tipo_lavorazione || '',
        localita: lavoro.localita || '',
        ettari: lavoro.ettari?.toString() || '',
        ore: lavoro.ore?.toString() || '',
        trattore_id: lavoro.trattore_id || '',
        trattore_nome: lavoro.trattore_nome || '',
        attrezzo_id: lavoro.attrezzo_id || '',
        attrezzo_nome: lavoro.attrezzo_nome || '',
        prezzo_ettaro: lavoro.prezzo_ettaro?.toString() || '',
        prezzo_ora: lavoro.prezzo_ora?.toString() || '',
        totale_calcolato: lavoro.totale_calcolato?.toString() || '',
        prezzo_finale: lavoro.prezzo_finale?.toString() || '',
        stato_pagamento: lavoro.stato_pagamento || 'non_pagato',
        data_pagamento: lavoro.data_pagamento || '',
        operatore: lavoro.operatore || '',
        note: lavoro.note || '',
        foto: lavoro.foto || '',
        coordinate_gps: lavoro.coordinate_gps || null
      });
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile caricare il lavoro');
      router.back();
    } finally {
      setLoading(false);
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

  const handleSave = async () => {
    if (!form.cliente_id) {
      Alert.alert(t('errore'), 'Seleziona un cliente');
      return;
    }
    if (!form.tipo_lavorazione) {
      Alert.alert(t('errore'), 'Seleziona un tipo di lavorazione');
      return;
    }
    if (!form.data) {
      Alert.alert(t('errore'), 'Inserisci la data');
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
        trattore_id: form.trattore_id || undefined,
        trattore_nome: form.trattore_nome || undefined,
        attrezzo_id: form.attrezzo_id || undefined,
        attrezzo_nome: form.attrezzo_nome || undefined,
        prezzo_ettaro: form.prezzo_ettaro ? parseFloat(form.prezzo_ettaro) : undefined,
        prezzo_ora: form.prezzo_ora ? parseFloat(form.prezzo_ora) : undefined,
        totale_calcolato: form.totale_calcolato ? parseFloat(form.totale_calcolato) : undefined,
        prezzo_finale: form.prezzo_finale ? parseFloat(form.prezzo_finale) : undefined,
        stato_pagamento: form.stato_pagamento,
        data_pagamento: form.data_pagamento || undefined,
        operatore: form.operatore || undefined,
        note: form.note || undefined,
        foto: form.foto || undefined,
        coordinate_gps: form.coordinate_gps || undefined
      };

      if (params.id) {
        await updateLavoroFatto(params.id, data);
      } else if (params.fromTodo) {
        await completaLavoro(params.fromTodo, data);
      } else {
        await createLavoroFatto(data);
      }

      router.back();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile salvare il lavoro');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('errore'), 'Permesso fotocamera negato');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true
    });

    if (!result.canceled && result.assets[0].base64) {
      setForm(prev => ({ ...prev, foto: `data:image/jpeg;base64,${result.assets[0].base64}` }));
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('errore'), 'Permesso fotocamera negato');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.5,
      base64: true
    });

    if (!result.canceled && result.assets[0].base64) {
      setForm(prev => ({ ...prev, foto: `data:image/jpeg;base64,${result.assets[0].base64}` }));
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

  const trattori = macchine.filter(m => m.tipo.toLowerCase().includes('trattore') || m.tipo.toLowerCase().includes('tractor'));
  const attrezzi = macchine.filter(m => !m.tipo.toLowerCase().includes('trattore') && !m.tipo.toLowerCase().includes('tractor'));

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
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
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('data')} *</Text>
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

        {/* Località */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('localita')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.localita}
              onChangeText={(v) => setForm(prev => ({ ...prev, localita: v }))}
              placeholder="Campo / Località"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Ettari e Ore */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('ettari')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={form.ettari}
                onChangeText={(v) => setForm(prev => ({ ...prev, ettari: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('ore')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={form.ore}
                onChangeText={(v) => setForm(prev => ({ ...prev, ore: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
        </View>

        {/* Trattore e Attrezzo */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('trattore')}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setShowTrattorePicker(true)}
            >
              <Text style={[styles.pickerButtonTextSmall, { color: form.trattore_nome ? colors.text : colors.textSecondary }]} numberOfLines={1}>
                {form.trattore_nome || 'Seleziona'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('attrezzo')}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setShowAttrezzoPicker(true)}
            >
              <Text style={[styles.pickerButtonTextSmall, { color: form.attrezzo_nome ? colors.text : colors.textSecondary }]} numberOfLines={1}>
                {form.attrezzo_nome || 'Seleziona'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Prezzi */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('prezzo_ettaro')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={form.prezzo_ettaro}
                onChangeText={(v) => setForm(prev => ({ ...prev, prezzo_ettaro: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('prezzo_ora')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={form.prezzo_ora}
                onChangeText={(v) => setForm(prev => ({ ...prev, prezzo_ora: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
        </View>

        {/* Totale e Prezzo Finale */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('totale')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.input, { color: colors.primary, fontWeight: '600' }]}>
                € {form.totale_calcolato || '0.00'}
              </Text>
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('prezzo_finale')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={form.prezzo_finale}
                onChangeText={(v) => setForm(prev => ({ ...prev, prezzo_finale: v }))}
                keyboardType="numeric"
                placeholder="Manuale"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
        </View>

        {/* Stato Pagamento */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('stato_pagamento')}</Text>
          <View style={styles.statusRow}>
            <TouchableOpacity
              style={[
                styles.statusButton,
                { borderColor: colors.border },
                form.stato_pagamento === 'non_pagato' && { backgroundColor: colors.warning, borderColor: colors.warning }
              ]}
              onPress={() => setForm(prev => ({ ...prev, stato_pagamento: 'non_pagato', data_pagamento: '' }))}
            >
              <Text style={[styles.statusButtonText, form.stato_pagamento === 'non_pagato' && { color: '#fff' }]}>
                {t('non_pagato')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statusButton,
                { borderColor: colors.border },
                form.stato_pagamento === 'pagato' && { backgroundColor: colors.success, borderColor: colors.success }
              ]}
              onPress={() => setForm(prev => ({ ...prev, stato_pagamento: 'pagato', data_pagamento: new Date().toISOString().split('T')[0] }))}
            >
              <Text style={[styles.statusButtonText, form.stato_pagamento === 'pagato' && { color: '#fff' }]}>
                {t('pagato')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Operatore */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('operatore')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.operatore}
              onChangeText={(v) => setForm(prev => ({ ...prev, operatore: v }))}
              placeholder="Nome operatore"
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
              numberOfLines={3}
              placeholder="Note aggiuntive..."
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Foto e GPS */}
        <View style={styles.mediaSection}>
          <View style={styles.mediaButtons}>
            <TouchableOpacity
              style={[styles.mediaButton, { backgroundColor: colors.primaryLight }]}
              onPress={takePhoto}
            >
              <Ionicons name="camera" size={24} color="#fff" />
              <Text style={styles.mediaButtonText}>{t('foto')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.mediaButton, { backgroundColor: colors.primaryLight }]}
              onPress={pickImage}
            >
              <Ionicons name="images" size={24} color="#fff" />
              <Text style={styles.mediaButtonText}>Galleria</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.mediaButton, { backgroundColor: form.coordinate_gps ? colors.success : colors.primaryLight }]}
              onPress={getLocation}
            >
              <Ionicons name="location" size={24} color="#fff" />
              <Text style={styles.mediaButtonText}>GPS</Text>
            </TouchableOpacity>
          </View>

          {form.foto && (
            <View style={styles.photoPreview}>
              <Image source={{ uri: form.foto }} style={styles.photo} />
              <TouchableOpacity
                style={styles.removePhoto}
                onPress={() => setForm(prev => ({ ...prev, foto: '' }))}
              >
                <Ionicons name="close-circle" size={24} color={colors.error} />
              </TouchableOpacity>
            </View>
          )}

          {form.coordinate_gps && (
            <View style={[styles.gpsInfo, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="location" size={16} color={colors.success} />
              <Text style={[styles.gpsText, { color: colors.text }]}>
                {form.coordinate_gps.lat.toFixed(6)}, {form.coordinate_gps.lng.toFixed(6)}
              </Text>
            </View>
          )}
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

      {renderPicker(
        showTrattorePicker,
        () => setShowTrattorePicker(false),
        [...trattori, { id: '', nome: '-- Nessuno --' }],
        (item) => setForm(prev => ({ ...prev, trattore_id: item.id, trattore_nome: item.id ? item.nome : '' })),
        (item) => item.id || 'none',
        (item) => item.nome,
        t('trattore')
      )}

      {renderPicker(
        showAttrezzoPicker,
        () => setShowAttrezzoPicker(false),
        [...attrezzi, { id: '', nome: '-- Nessuno --' }],
        (item) => setForm(prev => ({ ...prev, attrezzo_id: item.id, attrezzo_nome: item.id ? item.nome : '' })),
        (item) => item.id || 'none',
        (item) => item.nome,
        t('attrezzo')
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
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
  pickerButtonTextSmall: {
    flex: 1,
    fontSize: 14,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  mediaSection: {
    marginTop: 8,
  },
  mediaButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  mediaButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  mediaButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  photoPreview: {
    marginTop: 16,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  removePhoto: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  gpsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  gpsText: {
    fontSize: 14,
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
