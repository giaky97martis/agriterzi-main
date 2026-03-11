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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import {
  getLavoroDaFare,
  createLavoroDaFare,
  updateLavoroDaFare,
  completaLavoro,
  getClienti,
  getTipiLavorazione,
  getCampi
} from '../src/services/api';
import { Cliente, TipoLavorazione, Campo } from '../src/types';

export default function LavoroDaFareFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { colors, t } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [clienti, setClienti] = useState<Cliente[]>([]);
  const [tipiLavorazione, setTipiLavorazione] = useState<TipoLavorazione[]>([]);
  const [campi, setCampi] = useState<Campo[]>([]);
  const [showClientePicker, setShowClientePicker] = useState(false);
  const [showTipoPicker, setShowTipoPicker] = useState(false);
  const [showPrioritaPicker, setShowPrioritaPicker] = useState(false);

  const [form, setForm] = useState({
    cliente_id: '',
    cliente_nome: '',
    tipo_lavoro: '',
    campo_id: '',
    campo_nome: '',
    localita: '',
    ettari_stimati: '',
    ore_previste: '',
    data_richiesta: '',
    priorita: 'media',
    note: ''
  });

  const prioritaOptions = [
    { value: 'bassa', label: t('priorita_bassa'), color: '#4CAF50' },
    { value: 'media', label: t('priorita_media'), color: '#FF9800' },
    { value: 'alta', label: t('priorita_alta'), color: '#F44336' },
    { value: 'urgente', label: t('priorita_urgente'), color: '#9C27B0' }
  ];

  useEffect(() => {
    loadData();
    if (params.id) {
      loadLavoro(params.id);
    }
  }, [params.id]);

  const loadData = async () => {
    try {
      const [clientiData, tipiData, campiData] = await Promise.all([
        getClienti(),
        getTipiLavorazione(),
        getCampi()
      ]);
      setClienti(clientiData);
      setTipiLavorazione(tipiData);
      setCampi(campiData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const loadLavoro = async (id: string) => {
    try {
      setLoading(true);
      const lavoro = await getLavoroDaFare(id);
      setForm({
        cliente_id: lavoro.cliente_id || '',
        cliente_nome: lavoro.cliente_nome || '',
        tipo_lavoro: lavoro.tipo_lavoro || '',
        campo_id: lavoro.campo_id || '',
        campo_nome: lavoro.campo_nome || '',
        localita: lavoro.localita || '',
        ettari_stimati: lavoro.ettari_stimati?.toString() || '',
        ore_previste: lavoro.ore_previste?.toString() || '',
        data_richiesta: lavoro.data_richiesta || '',
        priorita: lavoro.priorita || 'media',
        note: lavoro.note || ''
      });
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile caricare il lavoro');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.cliente_id) {
      Alert.alert(t('errore'), 'Seleziona un cliente');
      return;
    }
    if (!form.tipo_lavoro) {
      Alert.alert(t('errore'), 'Seleziona un tipo di lavoro');
      return;
    }

    try {
      setLoading(true);
      const data = {
        cliente_id: form.cliente_id,
        cliente_nome: form.cliente_nome,
        tipo_lavoro: form.tipo_lavoro,
        campo_id: form.campo_id || undefined,
        campo_nome: form.campo_nome || undefined,
        localita: form.localita || undefined,
        ettari_stimati: form.ettari_stimati ? parseFloat(form.ettari_stimati) : undefined,
        ore_previste: form.ore_previste ? parseFloat(form.ore_previste) : undefined,
        data_richiesta: form.data_richiesta || undefined,
        priorita: form.priorita,
        note: form.note || undefined
      };

      if (params.id) {
        await updateLavoroDaFare(params.id, data);
      } else {
        await createLavoroDaFare(data);
      }

      router.back();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile salvare il lavoro');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = () => {
    if (!params.id) return;

    router.push({
      pathname: '/lavoro-fatto-form',
      params: {
        fromTodo: params.id,
        cliente_id: form.cliente_id,
        cliente_nome: form.cliente_nome,
        tipo_lavorazione: form.tipo_lavoro,
        localita: form.localita,
        ettari: form.ettari_stimati,
        ore: form.ore_previste
      }
    });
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
        {/* Cliente Picker */}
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

        {/* Tipo Lavoro Picker */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('tipo_lavoro')} *</Text>
          <TouchableOpacity
            style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowTipoPicker(true)}
          >
            <Ionicons name="construct-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.pickerButtonText, { color: form.tipo_lavoro ? colors.text : colors.textSecondary }]}>
              {form.tipo_lavoro || 'Seleziona tipo lavoro'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Priorità Picker */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('priorita')}</Text>
          <TouchableOpacity
            style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowPrioritaPicker(true)}
          >
            <View style={[styles.priorityDot, { backgroundColor: prioritaOptions.find(p => p.value === form.priorita)?.color }]} />
            <Text style={[styles.pickerButtonText, { color: colors.text }]}>
              {prioritaOptions.find(p => p.value === form.priorita)?.label}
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
                value={form.ettari_stimati}
                onChangeText={(v) => setForm(prev => ({ ...prev, ettari_stimati: v }))}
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
                value={form.ore_previste}
                onChangeText={(v) => setForm(prev => ({ ...prev, ore_previste: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
        </View>

        {/* Data Richiesta */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('data_richiesta')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.data_richiesta}
              onChangeText={(v) => setForm(prev => ({ ...prev, data_richiesta: v }))}
              placeholder="GG/MM/AAAA"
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

        {/* Segna Completato Button */}
        {params.id && (
          <TouchableOpacity
            style={[styles.completeButton, { backgroundColor: colors.success }]}
            onPress={handleComplete}
          >
            <Ionicons name="checkmark-circle" size={24} color="#fff" />
            <Text style={styles.completeButtonText}>{t('segna_completato')}</Text>
          </TouchableOpacity>
        )}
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
        (item) => setForm(prev => ({ ...prev, tipo_lavoro: item.nome })),
        (item) => item.id,
        (item) => item.nome,
        t('tipo_lavoro')
      )}

      {renderPicker(
        showPrioritaPicker,
        () => setShowPrioritaPicker(false),
        prioritaOptions,
        (item) => setForm(prev => ({ ...prev, priorita: item.value })),
        (item) => item.value,
        (item) => item.label,
        t('priorita')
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
  priorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
