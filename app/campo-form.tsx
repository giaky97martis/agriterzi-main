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
import * as Location from 'expo-location';
import { useAppStore } from '../src/store/appStore';
import { getCampo, createCampo, updateCampo, getClienti } from '../src/services/api';
import { Cliente } from '../src/types';

export default function CampoFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { colors, t } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [clienti, setClienti] = useState<Cliente[]>([]);
  const [showClientePicker, setShowClientePicker] = useState(false);

  const [form, setForm] = useState({
    nome: '',
    cliente_id: '',
    cliente_nome: '',
    localita: '',
    superficie_ettari: '',
    note: '',
    coordinate_gps: null as { lat: number; lng: number } | null
  });

  useEffect(() => {
    loadClienti();
    if (params.id) {
      loadCampo(params.id);
    }
  }, [params.id]);

  const loadClienti = async () => {
    try {
      const data = await getClienti();
      setClienti(data);
    } catch (error) {
      console.error('Error loading clienti:', error);
    }
  };

  const loadCampo = async (id: string) => {
    try {
      setLoading(true);
      const campo = await getCampo(id);
      const cliente = clienti.find(c => c.id === campo.cliente_id);
      setForm({
        nome: campo.nome || '',
        cliente_id: campo.cliente_id || '',
        cliente_nome: cliente?.nome_azienda || '',
        localita: campo.localita || '',
        superficie_ettari: campo.superficie_ettari?.toString() || '',
        note: campo.note || '',
        coordinate_gps: campo.coordinate_gps || null
      });
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile caricare il campo');
      router.back();
    } finally {
      setLoading(false);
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
    if (!form.nome.trim()) {
      Alert.alert(t('errore'), 'Il nome è obbligatorio');
      return;
    }

    try {
      setLoading(true);
      const data = {
        nome: form.nome.trim(),
        cliente_id: form.cliente_id || undefined,
        localita: form.localita.trim() || undefined,
        superficie_ettari: form.superficie_ettari ? parseFloat(form.superficie_ettari) : undefined,
        note: form.note.trim() || undefined,
        coordinate_gps: form.coordinate_gps || undefined
      };

      if (params.id) {
        await updateCampo(params.id, data);
      } else {
        await createCampo(data);
      }

      router.back();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile salvare');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Nome */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Nome Campo *</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="map-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.nome}
              onChangeText={(v) => setForm(prev => ({ ...prev, nome: v }))}
              placeholder="Nome del campo"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Cliente */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('cliente')}</Text>
          <TouchableOpacity
            style={[styles.pickerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowClientePicker(true)}
          >
            <Ionicons name="people-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.pickerButtonText, { color: form.cliente_nome ? colors.text : colors.textSecondary }]}>
              {form.cliente_nome || 'Seleziona cliente (opzionale)'}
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
              placeholder="Località"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Superficie */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('superficie_ettari')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="resize-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={form.superficie_ettari}
              onChangeText={(v) => setForm(prev => ({ ...prev, superficie_ettari: v }))}
              keyboardType="numeric"
              placeholder="Ettari"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* GPS */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('posizione_gps')}</Text>
          <TouchableOpacity
            style={[styles.gpsButton, { backgroundColor: form.coordinate_gps ? colors.success : colors.primaryLight }]}
            onPress={getLocation}
          >
            <Ionicons name="navigate" size={24} color="#fff" />
            <Text style={styles.gpsButtonText}>
              {form.coordinate_gps ? 'Posizione salvata' : 'Ottieni posizione GPS'}
            </Text>
          </TouchableOpacity>
          {form.coordinate_gps && (
            <Text style={[styles.gpsCoords, { color: colors.success }]}>
              {form.coordinate_gps.lat.toFixed(6)}, {form.coordinate_gps.lng.toFixed(6)}
            </Text>
          )}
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

      {/* Cliente Picker */}
      <Modal visible={showClientePicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t('cliente')}</Text>
              <TouchableOpacity onPress={() => setShowClientePicker(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={[{ id: '', nome_azienda: '-- Nessuno --' }, ...clienti]}
              keyExtractor={(item) => item.id || 'none'}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.pickerItem, { borderBottomColor: colors.border }]}
                  onPress={() => {
                    setForm(prev => ({
                      ...prev,
                      cliente_id: item.id,
                      cliente_nome: item.id ? item.nome_azienda : ''
                    }));
                    setShowClientePicker(false);
                  }}
                >
                  <Text style={[styles.pickerItemText, { color: colors.text }]}>
                    {item.nome_azienda}
                  </Text>
                </TouchableOpacity>
              )}
            />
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
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  gpsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  gpsCoords: {
    marginTop: 8,
    fontSize: 12,
    textAlign: 'center',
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
  pickerItem: {
    padding: 16,
    borderBottomWidth: 1,
  },
  pickerItemText: {
    fontSize: 16,
  },
});
