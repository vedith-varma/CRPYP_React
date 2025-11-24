export const detectSeason = (validSeasons) => {
  const month = new Date().getMonth() + 1;
  const guess = month >= 6 && month <= 9 ? 'Kharif'
              : month >= 10 && month <= 11 ? 'Rabi'
              : [12,1,2].includes(month) ? 'Winter'
              : 'Summer';
  return validSeasons.includes(guess) ? guess : validSeasons[0];
};
