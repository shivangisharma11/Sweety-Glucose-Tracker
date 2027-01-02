
import api from "./api";

export const getDailyReport = async (date) => {
  const response = await api.get("/reports/daily", {
    params: { date },
  });

  return response.data;
};

export const getMonthToDateReport = async () => {
  const response = await api.get("/reports/month-to-date");
  return response.data;
};

export const getPreviousMonthReport = async () => {
  const response = await api.get("/reports/previous-month");
  return response.data;
};
