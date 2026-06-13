import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export function useCookies() {
  const [cookies, setCookies] = useState({});

  const refresh = () => {
    setCookies(Cookies.get());
  };

  useEffect(() => {
    refresh();
  }, []);

  const setCookie = (name, value, options) => {
    Cookies.set(name, value, options);
    refresh();
  };

  const removeCookie = (name) => {
    Cookies.remove(name);
    refresh();
  };

  return { cookies, setCookie, removeCookie, refresh };
}