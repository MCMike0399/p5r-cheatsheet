import { DataProvider } from "./context/DataContext";
import { AppContent } from "./AppContent";
import "./index.css";

const App = () => {
   return (
      <DataProvider>
         <AppContent />
      </DataProvider>
   );
};

export default App;
