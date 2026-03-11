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
  getMacchina,
  createMacchina,
  updateMacchina,
  addManutenzione,
  addGuasto
} from '../src/services/api';
import { Macchina, Manutenzione, Guasto } from '../src/types';

const TIPI_MACCHINA = [
  'Trattore',
  'Seminatrice',
  'Erpice',
  'Botte diserbo',
  'Spandiconcime',
  'Aratro',
  'Fresa',
  'Pressa',
  'Trincia',
  'Rimorchio',
  'Mietitrebbia',
  'Rullatore',
  'Ripuntatore',
  'Altro'
];

export default function MacchinaFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { colors, t } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [showTipoPicker, setShowTipoPicker] = useState(false);
  const [showManutenzioneModal, setShowManutenzioneModal] = useState(false);
  const [showGuastoModal, setShowGuastoModal] = useState(false);

  const [form, setForm] = useState({
    nome: '',
    tipo: '',
    ore_totali: '',
    note: '',
    manutenzioni: [] as Manutenzione[],
    guasti: [] as Guasto[]
  });

  const [newManutenzione, setNewManutenzione] = useState({
    data: new Date().toISOString().split('T')[0],
    tipo: '',
    note: ''
  });

  const [newGuasto, setNewGuasto] = useState({
    descrizione: '',
    data: new Date().toISOString().split('T')[0],
    note: ''
  });

  useEffect(() => {
    if (params.id) {
      loadMacchina(params.id);
    }
  }, [params.id]);

  const loadMacchina = async (id: string) => {
    try {
      setLoading(true);
      const macchina = await getMacchina(id);
      setForm({
        nome: macchina.nome || '',
        tipo: macchina.tipo || '',
        ore_totali: macchina.ore_totali?.toString() || '',
        note: macchina.note || '',
        manutenzioni: macchina.manutenzioni || [],
        guasti: macchina.guasti || []
      });
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile caricare la macchina');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.nome.trim()) {
      Alert.alert(t('errore'), 'Il nome è obbligatorio');
      return;
    }
    if (!form.tipo) {
      Alert.alert(t('errore'), 'Seleziona un tipo');
      return;
    }

    try {
      setLoading(true);
      const data = {
        nome: form.nome.trim(),
        tipo: form.tipo,
        ore_totali: form.ore_totali ? parseFloat(form.ore_totali) : 0,
        note: form.note.trim() || undefined,
        manutenzioni: form.manutenzioni,
        guasti: form.guasti
      };

      if (params.id) {
        await updateMacchina(params.id, data);
      } else {
        await createMacchina(data);
      }

      router.back();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile salvare');
    } finally {
      setLoading(false);
    }
  };

  const handleAddManutenzione = async () => {
    if (!newManutenzione.tipo.trim()) {
      Alert.alert(t('errore'), 'Inserisci il tipo di manutenzione');
      return;
    }

    if (params.id) {
      try {
        await addManutenzione(params.id, {
          data: newManutenzione.data,
          tipo: newManutenzione.tipo,
          note: newManutenzione.note || undefined,
          completata: false
        });
        loadMacchina(params.id);
      } catch (error) {
        Alert.alert(t('errore'), 'Impossibile aggiungere manutenzione');
      }
    } else {
      setForm(prev => ({
        ...prev,
        manutenzioni: [...prev.manutenzioni, {
          id: Date.now().toString(),
          data: newManutenzione.data,
          tipo: newManutenzione.tipo,
          note: newManutenzione.note,
          completata: false
        }]
      }));
    }

    setNewManutenzione({ data: new Date().toISOString().split('T')[0], tipo: '', note: '' });
    setShowManutenzioneModal(false);
  };

  const handleAddGuasto = async () => {
    if (!newGuasto.descrizione.trim()) {
      Alert.alert(t('errore'), 'Inserisci la descrizione del guasto');
      return;
    }

    if (params.id) {
      try {
        await addGuasto(params.id, {
          descrizione: newGuasto.descrizione,
          data: newGuasto.data,
          note: newGuasto.note || undefined,
          risolto: false
        });
        loadMacchina(params.id);
      } catch (error) {
        Alert.alert(t('errore'), 'Impossibile aggiungere guasto');
      }
    } else {
      setForm(prev => ({
        ...prev,
        guasti: [...prev.guasti, {
          id: Date.now().toString(),
          descrizione: newGuasto.descrizione,
          data: newGuasto.data,
          note: newGuasto.note,
          risolto: false
        }]
      }));
    }

    setNewGuasto({ descrizione: '', data: new Date().toISOString().split('T')[0], note: '' });
    setShowGuastoModal(false);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Nome */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('nome_macchina')} *</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="construct-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.nome}
              onChangeText={(v) => setForm(prev => ({ ...prev, nome: v }))}
              placeholder="Nome macchina"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Tipo */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('tipo_macchina')} *</Text>
          <TouchableOpacity
            style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowTipoPicker(true)}
          >
            <Text style={[styles.pickerButtonText, { color: form.tipo ? colors.text : colors.textSecondary }]}>
              {form.tipo || 'Seleziona tipo'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Ore Totali */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('ore_totali')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.ore_totali}
              onChangeText={(v) => setForm(prev => ({ ...prev, ore_totali: v }))}
              keyboardType="numeric"
              placeholder="0"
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
              placeholder="Note..."
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Manutenzioni */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('manutenzioni')}</Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primaryLight }]}
              onPress={() => setShowManutenzioneModal(true)}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          {form.manutenzioni.map((m, i) => (
            <View key={m.id || i} style={[styles.listItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.statusDot, { backgroundColor: m.completata ? colors.success : colors.warning }]} />
              <View style={styles.listItemContent}>
                <Text style={[styles.listItemTitle, { color: colors.text }]}>{m.tipo}</Text>
                <Text style={[styles.listItemDate, { color: colors.textSecondary }]}>{m.data}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Guasti */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('guasti')}</Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.error }]}
              onPress={() => setShowGuastoModal(true)}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          {form.guasti.map((g, i) => (
            <View key={g.id || i} style={[styles.listItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.statusDot, { backgroundColor: g.risolto ? colors.success : colors.error }]} />
              <View style={styles.listItemContent}>
                <Text style={[styles.listItemTitle, { color: colors.text }]}>{g.descrizione}</Text>
                <Text style={[styles.listItemDate, { color: colors.textSecondary }]}>{g.data}</Text>
              </View>
            </View>
          ))}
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
          <Text style={[styles.buttonText, { color: '#fff' }]}>
            {loading ? t('caricamento') : t('salva')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tipo Picker Modal */}
      <Modal visible={showTipoPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t('tipo_macchina')}</Text>
              <TouchableOpacity onPress={() => setShowTipoPicker(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={TIPI_MACCHINA}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.pickerItem, { borderBottomColor: colors.border }]}
                  onPress={() => {
                    setForm(prev => ({ ...prev, tipo: item }));
                    setShowTipoPicker(false);
                  }}
                >
                  <Text style={[styles.pickerItemText, { color: colors.text }]}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Manutenzione Modal */}
      <Modal visible={showManutenzioneModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t('aggiungi_manutenzione')}</Text>
              <TouchableOpacity onPress={() => setShowManutenzioneModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalForm}>
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Tipo manutenzione"
                placeholderTextColor={colors.textSecondary}
                value={newManutenzione.tipo}
                onChangeText={(v) => setNewManutenzione(prev => ({ ...prev, tipo: v }))}
              />
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Data (AAAA-MM-GG)"
                placeholderTextColor={colors.textSecondary}
                value={newManutenzione.data}
                onChangeText={(v) => setNewManutenzione(prev => ({ ...prev, data: v }))}
              />
              <TextInput
                style={[styles.modalInput, styles.multilineInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Note"
                placeholderTextColor={colors.textSecondary}
                value={newManutenzione.note}
                onChangeText={(v) => setNewManutenzione(prev => ({ ...prev, note: v }))}
                multiline
              />
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={handleAddManutenzione}
              >
                <Text style={styles.modalButtonText}>{t('aggiungi')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Guasto Modal */}
      <Modal visible={showGuastoModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t('aggiungi_guasto')}</Text>
              <TouchableOpacity onPress={() => setShowGuastoModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalForm}>
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Descrizione guasto"
                placeholderTextColor={colors.textSecondary}
                value={newGuasto.descrizione}
                onChangeText={(v) => setNewGuasto(prev => ({ ...prev, descrizione: v }))}
              />
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Data (AAAA-MM-GG)"
                placeholderTextColor={colors.textSecondary}
                value={newGuasto.data}
                onChangeText={(v) => setNewGuasto(prev => ({ ...prev, data: v }))}
              />
              <TextInput
                style={[styles.modalInput, styles.multilineInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Note"
                placeholderTextColor={colors.textSecondary}
                value={newGuasto.note}
                onChangeText={(v) => setNewGuasto(prev => ({ ...prev, note: v }))}
                multiline
              />
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.error }]}
                onPress={handleAddGuasto}
              >
                <Text style={styles.modalButtonText}>{t('aggiungi')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  pickerButtonText: {
    fontSize: 16,
  },
  section: {
    marginTop: 8,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  listItemDate: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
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
  modalForm: {
    padding: 16,
  },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  modalButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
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
