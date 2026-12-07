import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { operationsDestination } from '../routing/operations-navigation.js';

export default function OperationsLink({ to, ...props }) {
  const { user } = useAuth();
  return <Link {...props} to={operationsDestination(user?.role, to)} />;
}
