import test from 'node:test';
import assert from 'node:assert/strict';
import { ukStemmerCore } from './src/ml/ukStemmer.js';

test('Ukrainian Stemmer Unit Tests', async (t) => {
  await t.test('Should reduce noun to its root', () => {
    assert.strictEqual(ukStemmerCore('заява'), 'заяв');
    assert.strictEqual(ukStemmerCore('заявою'), 'заяв');
    assert.strictEqual(ukStemmerCore('заяві'), 'заяв');
  });

  await t.test('Should reduce verb to its root', () => {
    assert.strictEqual(ukStemmerCore('наказати'), 'наказ');
    assert.strictEqual(ukStemmerCore('наказав'), 'наказ');
    assert.strictEqual(ukStemmerCore('наказали'), 'наказ');
  });

  await t.test('Should handle short words safely', () => {
    assert.strictEqual(ukStemmerCore('акт'), 'акт');
    assert.strictEqual(ukStemmerCore('суд'), 'суд');
  });
});
