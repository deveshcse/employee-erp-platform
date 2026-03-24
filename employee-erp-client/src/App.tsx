import { AppRoutes } from "./routes/app-routes";
import { Toaster } from "sonner";

export function App() {
  return (
    <>
      <AppRoutes />
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
