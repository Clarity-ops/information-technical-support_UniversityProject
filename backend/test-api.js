export const createApiClient = (baseUrl) => (endpoint) => async (payload) =>
  (
    await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  ).json();

export const classifyDocument = createApiClient('http://localhost:3000')(
  '/api/classify',
);

export const runTests = (...texts) =>
  Promise.all(
    texts.map(async (text) => ({
      text,
      result: await classifyDocument({ text }),
    })),
  );

runTests(
  'Прошу надати мені щорічну відпустку',
  'Затвердити новий статут',
  'Акт прийому-передачі виконаних робіт',
)
  .then(console.log)
  .catch(console.error);
