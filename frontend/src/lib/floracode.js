import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  timeout: 120000,
  headers: { "Content-Type": "application/json" },
});

export const SIZE_OPTIONS = [
  { value: "1-3", label: "1–3", note: "Шёпот" },
  { value: "5-7", label: "5–7", note: "Знак" },
  { value: "9-11", label: "9–11", note: "Письмо" },
  { value: "13-17", label: "13–17", note: "Высказывание" },
  { value: "19-25", label: "19–25", note: "Поэма" },
  { value: "27-35", label: "27–35", note: "Проза" },
  { value: "37-51", label: "37–51", note: "Декларация" },
  { value: "55-99", label: "55–99", note: "Манифест" },
];

export const STYLES = [
  { value: "буквенный", label: "Буквенный — каждый цветок=буква" },
  { value: "слоговый", label: "Слоговый — стебли как слоги" },
  { value: "по словам", label: "По словам — логемы" },
  { value: "метафорический", label: "Метафорический — образы" },
];

export const TONES = [
  { value: "обычный", label: "Обычный" },
  { value: "дружеский", label: "Дружеский" },
  { value: "семейный", label: "Семейный" },
  { value: "романтический", label: "Романтический" },
  { value: "ядовитый", label: "Ядовитый / саркастичный" },
];

export const SHAPES = ["круглый", "асимметричный", "линейный", "каскадный", "каркасный"];
export const PALETTES = ["аналогичный", "контрастный", "монохром", "полихром"];
export const PACKAGINGS = ["крафт", "холст", "коробка", "корзина", "плёнка"];
export const TRADITIONS = ["Москва", "Санкт-Петербург", "Лион", "Токио", "Стамбул", "Нью-Йорк", "Амстердам"];
