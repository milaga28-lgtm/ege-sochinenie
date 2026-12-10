/*
  Настройки сайта «Сочинение ЕГЭ».
  Подробная инструкция — в файле SETUP.md.
*/
window.APP_CONFIG = {
  // Вход и сохранение в аккаунте (отдельный проект Supabase только для этого сайта).
  // Project URL и публичный ключ (anon public / Publishable key) — Project Settings → API Keys.
  // Пока поля пустые, сайт работает без входа: всё хранится в браузере.
  supabaseUrl: 'https://gvogncqppteqnbrpcmvx.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2b2duY3FwcHRlcW5icnBjbXZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTkxMjQsImV4cCI6MjExMjQ3NTEyNH0.b0G0DKZT4S3krRG48G74ipzi20haNw2dH-_aj2AmvmM',
  // true — письма подключены (Brevo): код подтверждения при регистрации и «Забыли пароль?».
  emailsWork: false,

  // Дата ЕГЭ по русскому языку (основной день). Каждый год берётся из официального расписания.
  examDate: '2027-06-04',
  // true — дата из проекта расписания (на сайте будет пометка «по проекту расписания»).
  examDraft: true,
  // Другие дни — мелким шрифтом под отсчётом: ['ГГГГ-ММ-ДД', 'подпись'].
  examExtra: [
    ['2027-03-23', 'досрочный период'],
    ['2027-09-24', 'дополнительный период']
  ]
};
