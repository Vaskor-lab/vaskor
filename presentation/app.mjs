import { connectKnowledge } from '../connection/connect.mjs';
import { renderSelection } from './render.mjs';
const form = document.querySelector('#search-form');
const input = document.querySelector('#query');
const button = form.querySelector('button');
const output = document.querySelector('#results');
try {
  const datasetUrl = new URL('../examples/synthetic-v1.0.json', import.meta.url);
  const response = await fetch(datasetUrl);
  if (!response.ok) throw new Error(`Dataset laden mislukt (${response.status})`);
  const dataset = await response.json();
  document.querySelector('#status').textContent = 'Synthetische testset geladen';
  input.disabled = false;
  button.disabled = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    output.innerHTML = renderSelection(connectKnowledge(dataset, input.value));
  });
} catch (error) {
  document.querySelector('#status').textContent = `Fout: ${error.message}`;
  console.error(error);
}
