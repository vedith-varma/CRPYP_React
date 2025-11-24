import { useEffect, useState } from 'react';
import axios from 'axios';
import { detectSeason } from '../utils/seasonUtils';

const useMetaData = (location, setForm) => {
  const [states, setStates] = useState([]);
  const [seasons, setSeasons] = useState([]);

  useEffect(() => {
    const fetchMeta = async () => {
      const [stateRes, seasonRes] = await Promise.all([
        axios.get('http://127.0.0.1:8000/states'),
        axios.get('http://127.0.0.1:8000/seasons'),
      ]);
      setStates(stateRes.data);
      setSeasons(seasonRes.data);

      setForm(f => ({
        ...f,
        state: stateRes.data.includes(location) ? location : stateRes.data[0],
        season: detectSeason(seasonRes.data)
      }));
    };

    fetchMeta();
  }, [location, setForm]);

  return { states, seasons };
};

export default useMetaData;
