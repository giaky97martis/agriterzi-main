export interface Cliente {
  id: string;
  nome_azienda: string;
  nome_contatto?: string;
  telefono?: string;
  email?: string;
  indirizzo?: string;
  partita_iva?: string;
  superficie_ettari?: number;
  note?: string;
  created_at: string;
  updated_at: string;
}

export interface Manutenzione {
  id: string;
  data: string;
  tipo: string;
  note?: string;
  completata: boolean;
}

export interface Guasto {
  id: string;
  descrizione: string;
  data: string;
  risolto: boolean;
  data_risoluzione?: string;
  note?: string;
}

export interface Macchina {
  id: string;
  nome: string;
  tipo: string;
  ore_totali: number;
  manutenzioni: Manutenzione[];
  guasti: Guasto[];
  note?: string;
  created_at: string;
  updated_at: string;
}

export interface Campo {
  id: string;
  nome: string;
  cliente_id?: string;
  localita?: string;
  superficie_ettari?: number;
  coordinate_gps?: { lat: number; lng: number };
  note?: string;
  created_at: string;
  updated_at: string;
}

export interface LavoroDaFare {
  id: string;
  cliente_id: string;
  cliente_nome?: string;
  tipo_lavoro: string;
  campo_id?: string;
  campo_nome?: string;
  localita?: string;
  ettari_stimati?: number;
  ore_previste?: number;
  data_richiesta?: string;
  priorita: string;
  note?: string;
  created_at: string;
  updated_at: string;
}

export interface LavoroFatto {
  id: string;
  cliente_id: string;
  cliente_nome?: string;
  data: string;
  tipo_lavorazione: string;
  campo_id?: string;
  campo_nome?: string;
  localita?: string;
  ettari?: number;
  ore?: number;
  trattore_id?: string;
  trattore_nome?: string;
  attrezzo_id?: string;
  attrezzo_nome?: string;
  prezzo_ettaro?: number;
  prezzo_ora?: number;
  totale_calcolato?: number;
  prezzo_finale?: number;
  stato_pagamento: string;
  data_pagamento?: string;
  operatore?: string;
  note?: string;
  foto?: string;
  coordinate_gps?: { lat: number; lng: number };
  created_at: string;
  updated_at: string;
}

export interface TipoLavorazione {
  id: string;
  nome: string;
  prezzo_default_ettaro?: number;
  prezzo_default_ora?: number;
  is_default: boolean;
  created_at: string;
}

export interface Statistiche {
  totale_lavori: number;
  totale_ettari: number;
  totale_ore: number;
  totale_fatturato: number;
  totale_pagato: number;
  totale_non_pagato: number;
  per_cliente: Array<{
    nome: string;
    lavori: number;
    ettari: number;
    ore: number;
    fatturato: number;
  }>;
  per_lavorazione: Array<{
    tipo: string;
    lavori: number;
    ettari: number;
    ore: number;
    fatturato: number;
  }>;
}

export interface Debitore {
  cliente_id: string;
  cliente_nome: string;
  lavori: Array<{
    id: string;
    data: string;
    tipo_lavorazione: string;
    importo: number;
  }>;
  totale_dovuto: number;
}
