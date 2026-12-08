import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Analyzer from './pages/Analyzer';
import BruteForce from './pages/BruteForce';
import Guide from './pages/Guide';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="analyzer" element={<Analyzer />} />
        <Route path="brute-force" element={<BruteForce />} />
        <Route path="guide" element={<Guide />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
