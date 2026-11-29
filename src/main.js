import flagsmith from '@flagsmith/flagsmith';

const FLAG_NAME = 'signup_button_cta';
const CONVERSION_EVENT = 'signup_button_click';
const IDENTITY_STORAGE_KEY = 'flagsmith-demo-identity';

const signupButton = document.querySelector('#signup-button');
const simulateButton = document.querySelector('#simulate-button');
const statusMessage = document.querySelector('#status');
const simulationStatus = document.querySelector('#simulation-status');
const visitorResults = document.querySelector('#visitor-results');
const errorMessage = document.querySelector('#error');

if (!(signupButton instanceof HTMLButtonElement)) {
  throw new Error('The sign-up button element is missing.');
}

if (!(statusMessage instanceof HTMLParagraphElement)) {
  throw new Error('The status message element is missing.');
}

if (!(simulateButton instanceof HTMLButtonElement)) {
  throw new Error('The simulation button element is missing.');
}

if (!(simulationStatus instanceof HTMLParagraphElement)) {
  throw new Error('The simulation status element is missing.');
}

if (!(visitorResults instanceof HTMLOListElement)) {
  throw new Error('The visitor results element is missing.');
}

if (!(errorMessage instanceof HTMLParagraphElement)) {
  throw new Error('The error message element is missing.');
}

function getIdentity() {
  let identity = localStorage.getItem(IDENTITY_STORAGE_KEY);

  if (!identity) {
    identity = crypto.randomUUID();
    localStorage.setItem(IDENTITY_STORAGE_KEY, identity);
  }

  return identity;
}

function showError(error) {
  const message = error instanceof Error ? error.message : String(error);
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  console.error(error);
}

async function initializeExperiment() {
  const environmentID = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY;

  if (!environmentID) {
    throw new Error('VITE_FLAGSMITH_ENVIRONMENT_KEY is not configured.');
  }

  await flagsmith.init({
    environmentID,
    enableEvents: true,
  });
  await flagsmith.identify(getIdentity());

  const experiment = flagsmith.getExperimentFlag(FLAG_NAME);
  if (typeof experiment?.value !== 'string' || experiment.value.length === 0) {
    throw new Error(`Flagsmith did not return a value for "${FLAG_NAME}".`);
  }

  signupButton.textContent = experiment.value;
  signupButton.disabled = false;
  simulateButton.disabled = false;
}

simulateButton.addEventListener('click', async () => {
  const totalVisitors = 300;
  const clickEvery = 3;
  const variationCounts = new Map();
  let conversions = 0;

  simulateButton.disabled = true;
  visitorResults.replaceChildren();

  try {
    for (let index = 0; index < totalVisitors; index += 1) {
      const identity = `signup-demo-${crypto.randomUUID()}`;
      await flagsmith.identify(identity);

      const experiment = flagsmith.getExperimentFlag(FLAG_NAME);
      if (!experiment?.experiment?.inExperiment) {
        throw new Error(`Visitor ${index + 1} was not enrolled in the running experiment.`);
      }

      const variation = String(experiment.value);
      variationCounts.set(variation, (variationCounts.get(variation) ?? 0) + 1);

      const visitorResult = document.createElement('li');
      visitorResult.textContent = `Visitor ${index + 1}: ${variation}${index % clickEvery === 0 ? ' — clicked' : ''}`;
      visitorResults.append(visitorResult);

      if (index % clickEvery === 0) {
        flagsmith.trackEvent(CONVERSION_EVENT);
        conversions += 1;
      }

      if ((index + 1) % 10 === 0) {
        simulationStatus.textContent = `Processed ${index + 1} of ${totalVisitors} visitors…`;
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }

    await flagsmith.flushEvents();
    const breakdown = [...variationCounts]
      .map(([variation, count]) => `${variation}: ${count}`)
      .join(', ');
    simulationStatus.textContent = `Sent ${totalVisitors} visitors (${breakdown}) and ${conversions} conversion events.`;
  } catch (error) {
    try {
      await flagsmith.flushEvents();
    } catch (flushError) {
      showError(flushError);
    }
    showError(error);
  } finally {
    simulateButton.disabled = false;
  }
});

signupButton.addEventListener('click', async () => {
  try {
    flagsmith.trackEvent(CONVERSION_EVENT);
    await flagsmith.flushEvents();
    statusMessage.textContent = 'Thanks — your click was recorded.';
  } catch (error) {
    showError(error);
  }
});

window.addEventListener('pagehide', () => {
  void flagsmith.flushEvents().catch(showError);
});

initializeExperiment().catch(showError);
