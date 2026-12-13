import { useState } from 'react';
import { useNavigate } from 'react-router';

const LAC = 100000;

// "min-max" in rupees; an empty side has no limit.
export const PRICE_RANGES = [
  { value: '', label: 'Price Range' },
  { value: `-${20 * LAC}`, label: 'Up to 20 lacs' },
  { value: `${20 * LAC}-${40 * LAC}`, label: '20 lacs to 40 lacs' },
  { value: `${40 * LAC}-${60 * LAC}`, label: '40 lacs to 60 lacs' },
  { value: `${60 * LAC}-${100 * LAC}`, label: '60 lacs to 1 crore' },
  { value: `${100 * LAC}-${200 * LAC}`, label: '1 crore to 2 crore' },
  { value: `${200 * LAC}-`, label: 'Above 2 crore' },
];

// The search box of the home page and the used cars page. It opens the car list.
export function useCarSearch() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ keyword: '', city: '', price: '' });

  function setValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function search(event) {
    event.preventDefault();
    const [minPrice, maxPrice] = values.price.split('-');
    const params = new URLSearchParams();
    const filters = { keyword: values.keyword.trim(), city: values.city, minPrice, maxPrice };
    for (const [name, value] of Object.entries(filters)) {
      if (value) params.set(name, value);
    }
    navigate(`/cars?${params}`);
  }

  return { values, setValue, search };
}
