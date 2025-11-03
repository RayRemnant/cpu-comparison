import { CPU } from '../types';

export const BASE_API_URL = process.env.NODE_ENV === 'production' 
  ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
  : 'http://localhost:3000';

export async function fetchCPUs() {
  try {
    const response = await fetch('/api/find', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching CPUs:', error);
    throw error;
  }
}

export async function fetchAmazonPrice(asin: string, tld: string) {
  try {
    const response = await fetch(`${BASE_API_URL}/api/amazon/getUniqueRecentDoc`, {
      method: "POST",
      body: JSON.stringify({
        filter: {
          asin: asin,
          tld: tld,
        }
      }),
      headers: { "Content-Type": "application/json" },
    });

    if (response.status === 200 && response.ok) {
      const amazonData = await response.json();
      if (amazonData?.[0]?.price) {
        return {
          asin: asin,
          price: amazonData[0].price
        };
      }
    }
  } catch (error) {
    console.error('Error fetching Amazon price:', error);
  }
  return null;
}