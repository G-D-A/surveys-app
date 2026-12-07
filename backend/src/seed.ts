import { pool } from "./db";
import type { Answer, Survey } from "./types";
import { surveySchema } from "./validation";

const surveys: Survey[] = [
  {
    // Содержит все три типа вопросов: на нём проверяем все экраны и правила валидации
    id: "srv_1",
    title: "App feedback",
    description: "Tell us what you think about the app",
    status: "active",
    questions: [
      { id: "q1", text: "What do you like most?", type: "text", required: true },
      {
        id: "q2",
        text: "How fast does the app feel?",
        type: "single_choice",
        required: true,
        options: ["fast", "normal", "slow"],
      },
      { id: "q3", text: "Overall rating", type: "rating", required: true },
      { id: "q4", text: "Anything we should improve?", type: "text", required: false },
    ],
  },
  {
    id: "srv_2",
    title: "Delivery experience",
    description: "Short survey about your last delivery",
    status: "active",
    questions: [
      {
        id: "q1",
        text: "How was the delivery time?",
        type: "single_choice",
        required: true,
        options: ["early", "on time", "late"],
      },
      { id: "q2", text: "Rate the courier", type: "rating", required: false },
    ],
  },
  {
    // Черновик: не должен попадать в список
    id: "srv_3",
    title: "New feature ideas (draft)",
    description: "Not published yet",
    status: "draft",
    questions: [
      { id: "q1", text: "What feature would you like next?", type: "text", required: true },
    ],
  },
  {
    // Закрытый: ответы не принимает, но результаты видны
    id: "srv_4",
    title: "Summer promo (closed)",
    description: "This survey is finished",
    status: "closed",
    questions: [
      {
        id: "q1",
        text: "Did you use the promo code?",
        type: "single_choice",
        required: true,
        options: ["yes", "no"],
      },
      { id: "q2", text: "Rate the promo", type: "rating", required: true },
    ],
  },
];

// Готовые ответы, чтобы экран результатов не был пустым
const seedResponses: { surveyId: string; userId: string; answers: Answer[] }[] = [
  {
    surveyId: "srv_1",
    userId: "seed_user_1",
    answers: [
      { questionId: "q1", value: "Great app, very convenient" },
      { questionId: "q2", selectedOption: "fast" },
      { questionId: "q3", rating: 5 },
    ],
  },
  {
    surveyId: "srv_1",
    userId: "seed_user_2",
    answers: [
      { questionId: "q1", value: "Clean design" },
      { questionId: "q2", selectedOption: "normal" },
      { questionId: "q3", rating: 4 },
      { questionId: "q4", value: "Add dark mode" },
    ],
  },
  {
    surveyId: "srv_1",
    userId: "seed_user_3",
    answers: [
      { questionId: "q1", value: "Easy to use" },
      { questionId: "q2", selectedOption: "fast" },
      { questionId: "q3", rating: 4 },
    ],
  },
  {
    surveyId: "srv_4",
    userId: "seed_user_1",
    answers: [
      { questionId: "q1", selectedOption: "yes" },
      { questionId: "q2", rating: 5 },
    ],
  },
  {
    surveyId: "srv_4",
    userId: "seed_user_2",
    answers: [
      { questionId: "q1", selectedOption: "no" },
      { questionId: "q2", rating: 2 },
    ],
  },
];

async function seed() {
  // Проверяем сами данные сида теми же правилами (например, у single_choice есть options)
  for (const s of surveys) surveySchema.parse(s);

  // Всё в одной транзакции: если что-то упадёт, в БД не останется половины сида
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Опросы: добавляем или обновляем, поэтому сид можно запускать повторно
    for (const s of surveys) {
      await client.query(
        `INSERT INTO surveys (id, title, description, status, questions)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           status = EXCLUDED.status,
           questions = EXCLUDED.questions`,
        [s.id, s.title, s.description, s.status, JSON.stringify(s.questions)]
      );
    }

    // Старые демо-ответы удаляем и вставляем заново, чтобы не плодить дубли.
    // Удаляем только точные id из сида: ответы реальных пользователей не трогаем
    const seedUserIds = [...new Set(seedResponses.map((r) => r.userId))];
    await client.query(`DELETE FROM responses WHERE user_id = ANY($1)`, [seedUserIds]);
    for (const r of seedResponses) {
      await client.query(
        `INSERT INTO responses (survey_id, user_id, answers) VALUES ($1, $2, $3)`,
        [r.surveyId, r.userId, JSON.stringify(r.answers)]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  console.log(`Seeded ${surveys.length} surveys and ${seedResponses.length} responses`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
