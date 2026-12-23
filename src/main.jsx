import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import ruRU from "antd/locale/ru_RU";
import { queryClient } from "./api/cache/queryClient";
import App from "./App";
import "./styles/global.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={ruRU}
        theme={{
          token: {
            colorPrimary: "#61892F",
            colorSuccess: "#61892F",
            colorText: "#222629",
            colorBgLayout: "#F5F7F2",
            borderRadius: 10,
            fontFamily: "Manrope, sans-serif",
            controlHeight: 42,
          },
          components: {
            Button: { fontWeight: 700 },
            Menu: { itemSelectedBg: "#EEF4E7", itemSelectedColor: "#456B1E" },
            Table: { headerBg: "#F5F7F2" },
          },
        }}
      >
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ConfigProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
