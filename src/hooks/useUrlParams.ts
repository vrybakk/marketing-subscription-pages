import { useEffect, useState } from 'react';

interface UrlParams {
  email: string;
  listId: string;
  isValid: boolean;
}

const useUrlParams = (): UrlParams => {
  const [params, setParams] = useState<UrlParams>({
    email: '',
    listId: '',
    isValid: false,
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email') || '';
    const listIdParam = urlParams.get('listId') || '';

    if (!listIdParam) {
      console.error('Missing listId parameter');
      window.location.href = process.env.MAIN_DOMAIN_URL || '';
      return;
    }

    setParams({
      email: emailParam,
      listId: listIdParam,
      isValid: true,
    });
  }, []);

  return params;
};

export default useUrlParams;
