import { BrowserRouter, Route, Routes } from "react-router-dom";
import HomePage from "./chat/Home";
import AuthPage from "./auth/Auth";
import ErrorBoundary from "../ErrorBoundary";

const App = () => {
  return (
    <div>
      <ErrorBoundary>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </div>
  );
};

export default App;
