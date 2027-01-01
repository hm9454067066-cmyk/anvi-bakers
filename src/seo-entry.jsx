import { renderToString } from "react-dom/server";
import App from "./App.jsx";
export const renderHome = () => renderToString(<App />);
export const productImages = import.meta.glob("./assets/products/*", { eager: true, query: "?url", import: "default" });
