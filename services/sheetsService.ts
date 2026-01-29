import { ExperimentResults } from "../types";

// Google Apps Script Web App URL - paste yours here
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxwzsq7_utekGiC9qBIYIEkgA7JL2fW-PD6J0dij0r6SnRAiu0Bf8IFyw5Z9CK2osYrgQ/exec";

export async function saveResults(results: ExperimentResults): Promise<void> {
  try {
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...results,
        timestamp: new Date().toISOString()
      })
    });
    console.log('Results saved to Google Sheets');
  } catch (error) {
    console.error('Error saving results:', error);
  }
}

export async function getAllResults(): Promise<Array<ExperimentResults & { timestamp: string }>> {
  try {
    const response = await fetch(SCRIPT_URL);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching results:', error);
    return [];
  }
}
