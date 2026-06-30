import Toast from 'react-native-toast-message';
import AppNavigation from './src/navigation/AppNavigation';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {AuthProvider} from './src/context/AuthContext'
const App = () => {

  return (
    <>
      <SafeAreaProvider>
        <AuthProvider>

        <AppNavigation /> 
      <Toast />
        </AuthProvider>
      </SafeAreaProvider>
    </>
  );
};

export default App;