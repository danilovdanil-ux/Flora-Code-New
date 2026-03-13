
export enum AppMode {
  ENTRY = 'ENTRY',
  SENDER = 'SENDER',
  FLORIST = 'FLORIST',
  RECEIVER = 'RECEIVER',
  DICTIONARY = 'DICTIONARY',
}

export enum MessageMode {
  REGULAR = 'REGULAR',
  POISON = 'POISON',
  CORPORATE = 'CORPORATE',
}

export enum BudState {
  CLOSED = 'CLOSED', // Будущее / Тайна
  HALF = 'HALF',     // Настоящее / Процесс
  FULL = 'FULL',     // Прошлое / Факт
  DRIED = 'DRIED',   // Завершение / Память
}

export enum AssemblyStyle {
  SPIRAL_CW = 'SPIRAL_CW',
  SPIRAL_CCW = 'SPIRAL_CCW',
  SPIRAL_TIGHT = 'SPIRAL_TIGHT',
  SPIRAL_LOOSE = 'SPIRAL_LOOSE',
  CASCADE_LTR = 'CASCADE_LTR',
  CASCADE_RTL = 'CASCADE_RTL',
  VERTICAL = 'VERTICAL',
}

export enum TranslationMode {
  LETTERS = 'LETTERS',     // Буквенный шифр
  SYLLABLES = 'SYLLABLES', // Слоговое письмо
  WORDS = 'WORDS',         // Словарные логемы
  METAPHORS = 'METAPHORS', // Семантический перевод
}

export enum Region {
  RUSSIA = 'RUSSIA',
  FRANCE = 'FRANCE',
  JAPAN = 'JAPAN',
  UAE = 'UAE',
  USA = 'USA',
}

export enum Language {
  RUSSIAN = 'RUSSIAN',
  ENGLISH = 'ENGLISH',
  FRENCH = 'FRENCH',
  JAPANESE = 'JAPANESE',
  ARABIC = 'ARABIC',
}

export interface BouquetComponent {
  flowerType: string;
  color: string;
  quantity: number;
  meaning: string;
  role: 'Topic' | 'Negation' | 'Action' | 'Question' | 'Hyperbole' | 'Finality';
  budState: BudState;
  letter?: string;
  originalType?: string;
}

export interface Bouquet {
  id: string;
  originalMessage: string;
  components: BouquetComponent[];
  greenery: string[];
  punctuation: string[]; 
  style: string;
  assemblyStyle: AssemblyStyle;
  messageMode: MessageMode;
  translationMode?: TranslationMode;
  region?: Region;
  language?: Language;
  totalPriceEstimate: number;
  explanation: string;
  imageUrl?: string;
}
