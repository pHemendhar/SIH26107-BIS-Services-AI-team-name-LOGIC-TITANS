import { useContext } from 'react';
import { AuthContext, DEMO_USERS } from '../context/AuthContext.jsx';

/**
 * Custom hook to access the AuthContext
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export { DEMO_USERS };
export default useAuth;
