// data.js — запасной массив секций: используется, если data/sports.json не загрузился

const localSports = [
  { id: 1, name: "Плавание", category: "water", desc: "Техника, выносливость и скорость на воде.", place: "Grand Pool fitness centre", days: "Пн, Ср, Пт", time: "10:00", free: 5 },
  { id: 2, name: "Бокс", category: "combat", desc: "Стойка, удары и работа в паре.", place: "Зал бокса, спорткомплекс", days: "Вт, Чт", time: "18:00", free: 0 },
  { id: 3, name: "Шахматы", category: "mind", desc: "Дебюты, тактика и разбор партий.", place: "Аудитория 305", days: "Сб", time: "15:00", free: 12 },
  { id: 4, name: "Пилатес", category: "fitness", desc: "Мышцы кора, осанка и гибкость.", place: "Зал групповых программ", days: "Пн, Чт", time: "17:00", free: 3 },
  { id: 5, name: "Фитнес", category: "fitness", desc: "Групповые тренировки под музыку.", place: "Зал групповых программ", days: "Вт, Пт", time: "09:00", free: 8 },
  { id: 6, name: "Тренажёрный зал", category: "fitness", desc: "Силовые тренировки с тренером и самостоятельно.", place: "Спорткомплекс, 2 этаж", days: "Каждый день", time: "08:00–21:00", free: 20 },
  { id: 7, name: "Борьба", category: "combat", desc: "Броски, захваты и работа в партере.", place: "Зал борьбы", days: "Пн, Ср", time: "19:00", free: 4 },
  { id: 8, name: "Martial arts", category: "combat", desc: "Техники разных боевых искусств.", place: "Зал бокса, спорткомплекс", days: "Ср, Сб", time: "16:00", free: 6 },
  { id: 9, name: "Аквааэробика", category: "water", desc: "Лёгкая тренировка в воде для всех уровней.", place: "Grand Pool fitness centre", days: "Вт, Чт", time: "12:00", free: 10 }
];
