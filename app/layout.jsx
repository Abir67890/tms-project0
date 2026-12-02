import ErgoAISectionsMenuBridge from "../src/components/ErgoAISectionsMenuBridge";
import "./globals.css";
import AppTopBar from "./components/AppTopBar";
import FloatingWheelMenu from "./components/FloatingWheelMenu";
import DeepPageEscapeDock from "./components/DeepPageEscapeDock";
import { TMSVideoProvider } from "../src/store/TMSVideoContext";

export const metadata = {
  title: "ErgoAI TMS Cockpit",
  description: "ErgoPulse Command Center",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <TMSVideoProvider>
          <AppTopBar />
          {children}
          <FloatingWheelMenu />
          <DeepPageEscapeDock />
          <ErgoAISectionsMenuBridge />
        </TMSVideoProvider>
      </body>
    </html>
  );
}
