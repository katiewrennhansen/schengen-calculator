import { Calculator } from "./components/Calculator/Calculator.tsx";
import { Disclaimer } from "./components/Disclaimer/Disclaimer.tsx";
import { Header } from "./components/Header/Header.tsx";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <Header />

      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-10 sm:px-6">
        <main>
          <Calculator />
        </main>
        <footer>
          <Disclaimer />
        </footer>
      </div>
    </div>
  );
}
