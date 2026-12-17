import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { Spinner } from './components/ui';
import { useAuth } from './lib/auth';
import { Login, Register } from './pages/AuthPages';
import ChatRoom from './pages/ChatRoom';
import Chats from './pages/Chats';
import Favorites from './pages/Favorites';
import Home from './pages/Home';
import ListingDetail from './pages/ListingDetail';
import ListingForm from './pages/ListingForm';
import Profile from './pages/Profile';

function Protected({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <Spinner />;
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/listing/:id" element={<ListingDetail />} />
        <Route path="/new" element={<Protected><ListingForm mode="new" /></Protected>} />
        <Route path="/edit/:id" element={<Protected><ListingForm mode="edit" /></Protected>} />
        <Route path="/favorites" element={<Protected><Favorites /></Protected>} />
        <Route path="/chats" element={<Protected><Chats /></Protected>} />
        <Route path="/chats/:id" element={<Protected><ChatRoom /></Protected>} />
        <Route path="/profile" element={<Protected><Profile /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
