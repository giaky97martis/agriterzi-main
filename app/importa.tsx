import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { importaLavori } from '../src/services/api';

export default function ImportaScreen() {
  const router = useRouter();
  const { colors, t } = useAppStore();
  const [testo, setTesto] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ lavori_creati: number; errori: string[] } | null>(null);

  const handleImport = async () => {
    if (!testo.trim()) {
      Alert.alert(t('errore'), 'Inserisci i dati da importare');
      return;
    }

    try {
      setLoading(true);
      const res = await importaLavori(testo);
      setResult(res);
      if (res.lavori_creati > 0) {
        Alert.alert(
          t('successo'),
          `${res.lavori_creati} ${t('lavori_creati')}!`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile importare i lavori');
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setTesto('');
    setResult(null);
  };

  const exampleText = `Rossi Mario, 2025-07-01, Aratura, 5 ha, 250
Bianchi Luigi, 2025-07-02, Semina, 3.5 ha, 175
Verdi Paolo, 2025-07-03, Erpicatura, 8 ha, 320`;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Instructions */}
        <View style={[styles.infoBox, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="information-circle" size={24} color="#fff" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Formato Importazione</Text>
            <Text style={styles.infoText}>{t('formato_importazione')}</Text>
          </View>
        </View>

        {/* Example */}
        <View style={[styles.exampleBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.exampleTitle, { color: colors.text }]}>Esempio:</Text>
          <Text style={[styles.exampleText, { color: colors.textSecondary }]}>{exampleText}</Text>
          <TouchableOpacity
            style={[styles.exampleButton, { backgroundColor: colors.primary }]}
            onPress={() => setTesto(exampleText)}
          >
            <Text style={styles.exampleButtonText}>Usa esempio</Text>
          </TouchableOpacity>
        </View>

        {/* Input */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Dati da importare</Text>
          <View style={[styles.textAreaContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textArea, { color: colors.text }]}
              value={testo}
              onChangeText={setTesto}
              multiline
              numberOfLines={10}
              placeholder="Incolla qui i dati..."
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        {/* Result */}
        {result && (
          <View style={[styles.resultBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.resultHeader}>
              <Ionicons
                name={result.lavori_creati > 0 ? 'checkmark-circle' : 'alert-circle'}
                size={24}
                color={result.lavori_creati > 0 ? colors.success : colors.warning}
              />
              <Text style={[styles.resultTitle, { color: colors.text }]}>
                {result.lavori_creati} {t('lavori_creati')}
              </Text>
            </View>
            {result.errori.length > 0 && (
              <View style={styles.errorsContainer}>
                <Text style={[styles.errorsTitle, { color: colors.error }]}>Errori:</Text>
                {result.errori.map((err, i) => (
                  <Text key={i} style={[styles.errorText, { color: colors.textSecondary }]}>
                    {err}
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.button, styles.clearButton, { borderColor: colors.border }]}
          onPress={clearAll}
        >
          <Ionicons name="trash-outline" size={20} color={colors.text} />
          <Text style={[styles.buttonText, { color: colors.text }]}>Pulisci</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.importButton, { backgroundColor: colors.primary }]}
          onPress={handleImport}
          disabled={loading}
        >
          <Ionicons name="cloud-upload" size={20} color="#fff" />
          <Text style={[styles.buttonText, { color: '#fff' }]}>
            {loading ? t('caricamento') : t('importa')}
          </Text>
        </TouchableOpacity>
      </View>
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
  infoBox: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    marginTop: 4,
  },
  exampleBox: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  exampleTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    lineHeight: 20,
  },
  exampleButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  exampleButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  inputGroup: {
    marginTop: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  textAreaContainer: {
    borderRadius: 12,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 200,
    padding: 14,
    fontSize: 14,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  resultBox: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  errorsContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  errorsTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  errorText: {
    fontSize: 13,
    marginTop: 4,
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
  clearButton: {
    borderWidth: 1,
  },
  importButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
