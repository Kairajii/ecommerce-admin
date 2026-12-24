import { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { Loader } from "@/components/commonComponents/Loader";
import { AppRoutes } from "@/routes/AppRoutes";

const App = () => (
  <BrowserRouter>
    <Suspense fallback={<Loader />}>
      <AppRoutes />
    </Suspense>
    <Toaster richColors position="top-right" />
  </BrowserRouter>
);

export default App;
