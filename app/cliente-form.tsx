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
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { getCliente, createCliente, updateCliente } from '../src/services/api';
import { Cliente } from '../src/types';

export default function ClienteFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { colors, t } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nome_azienda: '',
    nome_contatto: '',
    telefono: '',
    email: '',
    indirizzo: '',
    partita_iva: '',
    superficie_ettari: '',
    note: ''
  });

  useEffect(() => {
    if (params.id) {
      loadCliente(params.id);
    }
  }, [params.id]);

  const loadCliente = async (id: string) => {
    try {
      setLoading(true);
      const cliente = await getCliente(id);
      setForm({
        nome_azienda: cliente.nome_azienda || '',
        nome_contatto: cliente.nome_contatto || '',
        telefono: cliente.telefono || '',
        email: cliente.email || '',
        indirizzo: cliente.indirizzo || '',
        partita_iva: cliente.partita_iva || '',
        superficie_ettari: cliente.superficie_ettari?.toString() || '',
        note: cliente.note || ''
      });
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile caricare il cliente');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.nome_azienda.trim()) {
      Alert.alert(t('errore'), 'Il nome azienda è obbligatorio');
      return;
    }

    try {
      setLoading(true);
      const data: Partial<Cliente> = {
        nome_azienda: form.nome_azienda.trim(),
        nome_contatto: form.nome_contatto.trim() || undefined,
        telefono: form.telefono.trim() || undefined,
        email: form.email.trim() || undefined,
        indirizzo: form.indirizzo.trim() || undefined,
        partita_iva: form.partita_iva.trim() || undefined,
        superficie_ettari: form.superficie_ettari ? parseFloat(form.superficie_ettari) : undefined,
        note: form.note.trim() || undefined
      };

      if (params.id) {
        await updateCliente(params.id, data);
      } else {
        await createCliente(data);
      }

      router.back();
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile salvare il cliente');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label: string,
    key: keyof typeof form,
    options?: {
      keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
      multiline?: boolean;
      icon?: string;
    }
  ) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {options?.icon && (
          <Ionicons name={options.icon as any} size={20} color={colors.textSecondary} style={styles.inputIcon} />
        )}
        <TextInput
          style={[
            styles.input,
            { color: colors.text },
            options?.multiline && styles.multilineInput
          ]}
          value={form[key]}
          onChangeText={(value) => setForm(prev => ({ ...prev, [key]: value }))}
          keyboardType={options?.keyboardType || 'default'}
          multiline={options?.multiline}
          numberOfLines={options?.multiline ? 4 : 1}
          placeholderTextColor={colors.textSecondary}
        />
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {renderInput(t('nome_azienda') + ' *', 'nome_azienda', { icon: 'business-outline' })}
        {renderInput(t('nome_contatto'), 'nome_contatto', { icon: 'person-outline' })}
        {renderInput(t('telefono'), 'telefono', { keyboardType: 'phone-pad', icon: 'call-outline' })}
        {renderInput(t('email'), 'email', { keyboardType: 'email-address', icon: 'mail-outline' })}
        {renderInput(t('indirizzo'), 'indirizzo', { icon: 'location-outline' })}
        {renderInput(t('partita_iva'), 'partita_iva', { icon: 'document-text-outline' })}
        {renderInput(t('superficie_ettari'), 'superficie_ettari', { keyboardType: 'numeric', icon: 'resize-outline' })}
        {renderInput(t('note'), 'note', { multiline: true, icon: 'document-outline' })}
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
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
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
});
