import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { themes, themeNames } from '../src/config/colors';
import { languageNames, Language } from '../src/config/i18n';
import { getTipiLavorazione, createTipoLavorazione, deleteTipoLavorazione } from '../src/services/api';
import { TipoLavorazione } from '../src/types';

export default function ImpostazioniScreen() {
  const { colors, t, theme, language, setTheme, setLanguage } = useAppStore();
  const [tipiLavorazione, setTipiLavorazione] = useState<TipoLavorazione[]>([]);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showTipiModal, setShowTipiModal] = useState(false);
  const [newTipo, setNewTipo] = useState('');

  useEffect(() => {
    loadTipi();
  }, []);

  const loadTipi = async () => {
    try {
      const data = await getTipiLavorazione();
      setTipiLavorazione(data);
    } catch (error) {
      console.error('Error loading tipi:', error);
    }
  };

  const handleAddTipo = async () => {
    if (!newTipo.trim()) {
      Alert.alert(t('errore'), 'Inserisci il nome del tipo');
      return;
    }

    try {
      await createTipoLavorazione({ nome: newTipo.trim() });
      setNewTipo('');
      loadTipi();
      Alert.alert(t('successo'), 'Tipo aggiunto');
    } catch (error) {
      Alert.alert(t('errore'), 'Impossibile aggiungere');
    }
  };

  const handleDeleteTipo = (tipo: TipoLavorazione) => {
    if (tipo.is_default) {
      Alert.alert(t('errore'), 'Non puoi eliminare un tipo predefinito');
      return;
    }

    Alert.alert(
      t('conferma'),
      `${t('elimina')} "${tipo.nome}"?`,
      [
        { text: t('annulla'), style: 'cancel' },
        {
          text: t('elimina'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTipoLavorazione(tipo.id);
              loadTipi();
            } catch (error) {
              Alert.alert(t('errore'), 'Impossibile eliminare');
            }
          }
        }
      ]
    );
  };

  const SettingRow = ({ icon, title, value, onPress }: { icon: string; title: string; value: string; onPress: () => void }) => (
    <TouchableOpacity
      style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={onPress}
    >
      <View style={[styles.settingIcon, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name={icon as any} size={20} color="#fff" />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.settingValue, { color: colors.textSecondary }]}>{value}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t('tema')}</Text>
        <SettingRow
          icon="color-palette"
          title={t('tema')}
          value={themeNames[theme] || theme}
          onPress={() => setShowThemePicker(true)}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t('lingua')}</Text>
        <SettingRow
          icon="language"
          title={t('lingua')}
          value={languageNames[language]}
          onPress={() => setShowLanguagePicker(true)}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t('tipi_lavorazione')}</Text>
        <TouchableOpacity
          style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => setShowTipiModal(true)}
        >
          <View style={[styles.settingIcon, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="list" size={20} color="#fff" />
          </View>
          <View style={styles.settingContent}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>{t('tipi_lavorazione')}</Text>
            <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
              {tipiLavorazione.length} tipi disponibili
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Informazioni</Text>
        <View style={[styles.infoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.infoTitle, { color: colors.text }]}>AgriTerzi</Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>Gestione Conto Terzi Agricolo</Text>
          <Text style={[styles.infoVersion, { color: colors.textSecondary }]}>Versione 1.0.0</Text>
        </View>
      </View>

      {/* Theme Picker Modal */}
      <Modal visible={showThemePicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t('tema')}</Text>
              <TouchableOpacity onPress={() => setShowThemePicker(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={Object.keys(themes)}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.themeItem, { borderBottomColor: colors.border }]}
                  onPress={() => {
                    setTheme(item);
                    setShowThemePicker(false);
                  }}
                >
                  <View style={[styles.themeColor, { backgroundColor: themes[item].primary }]} />
                  <Text style={[styles.themeText, { color: colors.text }]}>
                    {themeNames[item] || item}
                  </Text>
                  {theme === item && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Language Picker Modal */}
      <Modal visible={showLanguagePicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t('lingua')}</Text>
              <TouchableOpacity onPress={() => setShowLanguagePicker(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={Object.keys(languageNames) as Language[]}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.langItem, { borderBottomColor: colors.border }]}
                  onPress={() => {
                    setLanguage(item);
                    setShowLanguagePicker(false);
                  }}
                >
                  <Text style={[styles.langText, { color: colors.text }]}>
                    {languageNames[item]}
                  </Text>
                  {language === item && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Tipi Lavorazione Modal */}
      <Modal visible={showTipiModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface, maxHeight: '80%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t('tipi_lavorazione')}</Text>
              <TouchableOpacity onPress={() => setShowTipiModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            {/* Add New */}
            <View style={styles.addTipoContainer}>
              <TextInput
                style={[styles.addTipoInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Nuovo tipo lavorazione..."
                placeholderTextColor={colors.textSecondary}
                value={newTipo}
                onChangeText={setNewTipo}
              />
              <TouchableOpacity
                style={[styles.addTipoButton, { backgroundColor: colors.primary }]}
                onPress={handleAddTipo}
              >
                <Ionicons name="add" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={tipiLavorazione}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={[styles.tipoItem, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.tipoText, { color: colors.text }]}>{item.nome}</Text>
                  {item.is_default ? (
                    <View style={[styles.defaultBadge, { backgroundColor: colors.primaryLight }]}>
                      <Text style={styles.defaultBadgeText}>Default</Text>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => handleDeleteTipo(item)}>
                      <Ionicons name="trash-outline" size={20} color={colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
    marginLeft: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 14,
    marginTop: 2,
  },
  infoBox: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  infoText: {
    fontSize: 14,
    marginTop: 4,
  },
  infoVersion: {
    fontSize: 13,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '60%',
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
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  themeColor: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  themeText: {
    flex: 1,
    fontSize: 16,
  },
  langItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  langText: {
    flex: 1,
    fontSize: 16,
  },
  addTipoContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  addTipoInput: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  addTipoButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tipoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
  },
  tipoText: {
    flex: 1,
    fontSize: 15,
  },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  defaultBadgeText: {
    color: '#fff',
    fontSize: 12,
  },
});
