import { FC } from 'react';
import { Module, QueryProvider } from '@centreon/ui';
import { useAtomValue } from 'jotai';
import { userAtom } from '@centreon/ui-context';
import App from './App';

const DiscoPage: FC = () => {
  const user = useAtomValue(userAtom);
  const userTheme = user?.themeMode || 'light';
  const isDarkMode = userTheme === 'dark';

  return (
    <QueryProvider>
      <Module maxSnackbars={1} seedName="sipmontopology">
        <App isDarkMode={isDarkMode} />
      </Module>
    </QueryProvider>
  );
}

export default DiscoPage;
