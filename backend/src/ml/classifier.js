import natural from 'natural';
import { readFile, writeFile } from 'node:fs/promises';
import { ukStemmer } from './ukStemmer.js';

export const createClassifier = () => new natural.BayesClassifier(ukStemmer);

export const trainModel = (classifier) => (data) => {
  data.forEach(({ text, label }) => classifier.addDocument(text, label));
  classifier.train();
  return classifier;
};

export const classifyText = (classifier) => (text) => classifier.classify(text);

export const saveModel = (classifier) => async (filePath) =>
  writeFile(filePath, JSON.stringify(classifier), 'utf8');

export const loadModel = () => async (filePath) =>
  natural.BayesClassifier.restore(
    JSON.parse(await readFile(filePath, 'utf8')),
    ukStemmer,
  );
