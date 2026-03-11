import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Modal,
  FlatList,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import * as Location from 'expo-location';
import { useAppStore } from '../src/store/appStore';
import {
  createLavoroFatto,
  getClienti,
  getTipiLavorazione,
  transcribeVoice
} from '../src/services/api';
import { Cliente, TipoLavorazione } from '../src/types';

export default function NuovoLavoroVocaleScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [clienti, setClienti] = useState<Cliente[]>([]);
  const [tipiLavorazione, setTipiLavorazione] = useState<TipoLavorazione[]>([]);
  const [showClientePicker, setShowClientePicker] = useState(false);
  const [showTipoPicker, setShowTipoPicker] = useState(false);

  const [form, setForm] = useState({
    cliente_id: '',
    cliente_nome: '',
    data: new Date().toISOString().split('T')[0],
    tipo_lavorazione: '',
    ettari: '',
    ore: '',
    prezzo: '',
    totale: '',
    note: '',
    coordinate_gps: null as { lat: number; lng: number } | null
  });

  useEffect(() => {
    loadData();
    requestPermissions();
  }, []);

  useEffect(() => {
    calculateTotal();
  }, [form.ettari, form.ore, form.prezzo]);

  const loadData = async () => {
    try {
      const [clientiData, tipiData] = await Promise.all([
        getClienti(),
        getTipiLavorazione()
      ]);
      setClienti(clientiData);
      setTipiLavorazione(tipiData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const requestPermissions = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('errore'), 'Permesso microfono necessario per la registrazione vocale');
    }
  };

  const calculateTotal = () => {
    const ettari = parseFloat(form.ettari) || 0;
    const ore = parseFloat(form.ore) || 0;
    const prezzo = parseFloat(form.prezzo) || 0;

    if (prezzo > 0) {
      const quantity = ettari > 0 ? ettari : ore;
      const total = quantity * prezzo;
      if (total > 0) {
        setForm(prev => ({ ...prev, totale: total.toFixed(2) }));
      }
    }
  };

  const startRecording = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert(t('errore'), 'Impossibile avviare la registrazione');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    setIsRecording(false);
    setIsProcessing(true);

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      
      if (uri) {
        // Try AI transcription first, fallback to manual parsing
        try {
          const response = await fetch(uri);
          const blob = await response.blob();
          
          // Convert to base64
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64 = (reader.result as string).split(',')[1];
            
            try {
              const result = await transcribeVoice(base64);
              if (result.text) {
                setTranscribedText(result.text);
                parseVoiceInput(result.text);
              }
            } catch (apiError) {
              console.log('API transcription failed, using placeholder');
              Alert.alert(
                'Trascrizione',
                'Inserisci manualmente il testo dettato o riprova',
                [{ text: 'OK' }]
              );
            }
          };
          reader.readAsDataURL(blob);
        } catch (e) {
          console.error('Error processing audio:', e);
        }
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
    } finally {
      setRecording(null);
      setIsProcessing(false);
    }
  };

  const parseVoiceInput = (text: string) => {
    // Parse format: "Cliente Data Lavoro Ettari/ore Prezzo"
    // Example: "Rossi 15 luglio aratura 5 ettari 50 euro"
    
    const parts = text.toLowerCase().split(/\s+/);
    
    // Try to find cliente
    for (const cliente of clienti) {
      if (text.toLowerCase().includes(cliente.nome_azienda.toLowerCase())) {
        setForm(prev => ({
          ...prev,
          cliente_id: cliente.id,
          cliente_nome: cliente.nome_azienda
        }));
        break;
      }
    }

    // Try to find tipo lavorazione
    for (const tipo of tipiLavorazione) {
      if (text.toLowerCase().includes(tipo.nome.toLowerCase())) {
        setForm(prev => ({
          ...prev,
          tipo_lavorazione: tipo.nome
        }));
        break;
      }
    }

    // Find numbers - ettari/ore and price
    const numbers = text.match(/\d+([.,]\d+)?/g);
    if (numbers && numbers.length > 0) {
      // First number is usually hectares/hours
      const firstNum = parseFloat(numbers[0].replace(',', '.'));
      if (text.includes('ettar') || text.includes('ha')) {
        setForm(prev => ({ ...prev, ettari: firstNum.toString() }));
      } else if (text.includes('or')) {
        setForm(prev => ({ ...prev, ore: firstNum.toString() }));
      } else {
        setForm(prev => ({ ...prev, ettari: firstNum.toString() }));
      }

      // Second number is usually price
      if (numbers.length > 1) {
        const secondNum = parseFloat(numbers[1].replace(',', '.'));
        setForm(prev => ({ ...prev, prezzo: secondNum.toString() }));
      }
    }

    // Parse date if mentioned
    const datePatterns = [
      /(\d{1,2})\s*(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)/i,
      /(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/
    ];

    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        // Convert to date format
        const monthMap: Record<string, string> = {
          'gennaio': '01', 'febbraio': '02', 'marzo': '03', 'aprile': '04',
          'maggio': '05', 'giugno': '06', 'luglio': '07', 'agosto': '08',
          'settembre': '09', 'ottobre': '10', 'novembre': '11', 'dicembre': '12'
        };
        
        if (match[2] && monthMap[match[2].toLowerCase()]) {
          const day = match[1].padStart(2, '0');
          const month = monthMap[match[2].toLowerCase()];
          const year = new Date().getFullYear();
          setForm(prev => ({ ...prev, data: `${year}-${month}-${day}` }));
        }
        break;
      }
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
      setIsProcessing(true);
      const data = {
        cliente_id: form.cliente_id,
        cliente_nome: form.cliente_nome,
        data: form.data,
        tipo_lavorazione: form.tipo_lavorazione,
        ettari: form.ettari ? parseFloat(form.ettari) : undefined,
        ore: form.ore ? parseFloat(form.ore) : undefined,
        prezzo_ettaro: form.ettari && form.prezzo ? parseFloat(form.prezzo) : undefined,
        prezzo_ora: form.ore && form.prezzo && !form.ettari ? parseFloat(form.prezzo) : undefined,
        totale_calcolato: form.totale ? parseFloat(form.totale) : undefined,
        prezzo_finale: form.totale ? parseFloat(form.totale) : undefined,
        stato_pagamento: 'non_pagato',
        note: form.note || transcribedText || undefined,
        coordinate_gps: form.coordinate_gps || undefined
      };

      await createLavoroFatto(data);
      Alert.alert(t('successo'), 'Lavoro salvato!');
      router.back();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile salvare il lavoro');
    } finally {
      setIsProcessing(false);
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Voice Recording Section */}
        <View style={[styles.voiceSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.voiceTitle, { color: colors.text }]}>
            Registrazione Vocale
          </Text>
          <Text style={[styles.voiceHint, { color: colors.textSecondary }]}>
            Dì: "Cliente, Data, Lavorazione, Ettari/Ore, Prezzo"
          </Text>
          
          <TouchableOpacity
            style={[
              styles.recordButton,
              { backgroundColor: isRecording ? colors.error : colors.primary }
            ]}
            onPress={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
          >
            <Ionicons
              name={isRecording ? 'stop' : 'mic'}
              size={48}
              color="#fff"
            />
          </TouchableOpacity>
          
          <Text style={[styles.recordStatus, { color: isRecording ? colors.error : colors.textSecondary }]}>
            {isProcessing ? t('elaborazione') : isRecording ? t('parla_ora') : 'Premi per registrare'}
          </Text>

          {transcribedText ? (
            <View style={[styles.transcriptionBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Text style={[styles.transcriptionLabel, { color: colors.textSecondary }]}>
                Trascrizione:
              </Text>
              <Text style={[styles.transcriptionText, { color: colors.text }]}>
                "{transcribedText}"
              </Text>
            </View>
          ) : null}
        </View>

        {/* Manual Input Section */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          Verifica e completa
        </Text>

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

        {/* Prezzo e Totale */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Prezzo €</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.text, textAlign: 'center' }]}
                value={form.prezzo}
                onChangeText={(v) => setForm(prev => ({ ...prev, prezzo: v }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('totale')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
              <Text style={[styles.totalText, { color: colors.primary }]}>
                € {form.totale || '0.00'}
              </Text>
            </View>
          </View>
        </View>

        {/* GPS Button */}
        <TouchableOpacity
          style={[styles.gpsButton, { backgroundColor: form.coordinate_gps ? colors.success : colors.primaryLight }]}
          onPress={getLocation}
        >
          <Ionicons name="navigate" size={24} color="#fff" />
          <Text style={styles.gpsButtonText}>
            {form.coordinate_gps ? 'Posizione GPS salvata' : 'Ottieni posizione GPS'}
          </Text>
        </TouchableOpacity>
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
          disabled={isProcessing}
        >
          <Ionicons name="checkmark" size={20} color="#fff" />
          <Text style={[styles.buttonText, { color: '#fff' }]}>
            {isProcessing ? t('caricamento') : t('salva')}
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
    </View>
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
  voiceSection: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 24,
  },
  voiceTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  voiceHint: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  recordButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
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
  recordStatus: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  transcriptionBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    width: '100%',
  },
  transcriptionLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  transcriptionText: {
    fontSize: 15,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 12,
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
  unitText: {
    fontSize: 14,
    marginLeft: 4,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingVertical: 14,
    textAlign: 'center',
    flex: 1,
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
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  gpsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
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
