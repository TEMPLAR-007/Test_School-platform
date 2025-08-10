import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { persistor, store } from "./store";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./routes/App";
import Login from "./routes/Login";
import Exam from "./routes/Exam";
import Admin from "./routes/Admin";
import Supervisor from "./routes/Supervisor";
import RequireRole from "./components/RequireRole";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Login /> },
      { path: "exam", element: <RequireRole allow={["Student", "Supervisor", "Admin"]}><Exam /></RequireRole> },
      { path: "admin", element: <RequireRole allow={["Admin"]}><Admin /></RequireRole> },
      { path: "supervisor", element: <RequireRole allow={["Supervisor", "Admin"]}><Supervisor /></RequireRole> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={<div />} persistor={persistor}>
        <RouterProvider router={router} />
      </PersistGate>
    </Provider>
  </React.StrictMode>
);
