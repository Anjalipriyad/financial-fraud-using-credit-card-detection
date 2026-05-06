import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const getStats = async () => {
  try {
    const response = await apiClient.get('/stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching stats:', error);
    throw error;
  }
};

export const getRecentTransactions = async () => {
  try {
    const response = await apiClient.get('/recent');
    return response.data;
  } catch (error) {
    console.error('Error fetching recent transactions:', error);
    throw error;
  }
};

export const predictTransaction = async (transactionData) => {
  try {
    const response = await apiClient.post('/predict', transactionData);
    return response.data;
  } catch (error) {
    console.error('Error predicting transaction:', error);
    throw error;
  }
};
