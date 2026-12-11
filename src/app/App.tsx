import { selectedAtom, startRollAtom } from "@/store/AppStore.ts";
import { clamp } from "@/utils/MathUtil.ts";
import { useAtom, useSetAtom } from "jotai";
import { ChangeEvent, KeyboardEvent, ReactNode, useEffect, useRef, useState } from "react";
import { Key, X } from "lucide-react";

const Entry = ({ width, active, children }: { width: number; active?: boolean; children: ReactNode }) => {
  return (
    <div className="p-2" style={{ width: `calc((1 / ${width}) * 100%)` }}>
      <div
        className={`${width == 0 ? "empty" : ""} ${active ? "active" : ""} w-full h-full flex items-center justify-center bg-mauve-700
          rounded-2xl font-medium text-xl [.empty]:bg-mauve-800 text-mauve-100 [.active]:bg-amber-400`}
      >
        {width == 0 ? "Enter Items" : children}
      </div>
    </div>
  );
};

const InputSidebar = ({ text, onChange: handleChange }: { text: string; onChange: (e: ChangeEvent<HTMLTextAreaElement>) => any }) => {
  const setRoll = useSetAtom(startRollAtom);

  const handleClick = () => {
    setRoll(true);
  };

  return (
    <div className="border-mauve-600 border-0 border-l min-w-110 p-4 flex-col flex gap-4">
      <h1 className="text-center font-bold text-2xl">Words to Roll</h1>
      <textarea value={text} onChange={handleChange} className="rounded-xl border-mauve-600 p-4 w-full border outline-0 grow" />
      <div
        onClick={handleClick}
        className="rounded-xl bg-orange-400 hover:bg-orange-500 w-full h-10 text-xl font-medium text-black text-center flex justify-center
          cursor-pointer items-center"
      >
        Roll <span className="ml-2 text-base font-normal">(ctrl + enter)</span>
      </div>
    </div>
  );
};

const Overlay = () => {
  const [selected, setSelected] = useAtom(selectedAtom);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key == "Escape") setSelected([]);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  if (selected.length == 0) return <></>;
  console.log(selected);

  const handleClose = () => {
    setSelected([]);
  };

  return (
    <div className="absolute flex bg-black/72 w-full h-full items-center justify-center">
      <X onClick={handleClose} className="absolute top-4 right-4 w-8 h-8 cursor-pointer" />
      <div className="rounded-2xl bg-mauve-800 w-80 py-12 flex flex-col gap-4 items-center justify-center text-xl">
        {selected.map((s) => (
          <p>{s}</p>
        ))}
      </div>
    </div>
  );
};

const App = () => {
  const [roll, setRoll] = useAtom(startRollAtom);
  const [text, setText] = useState("");
  const [selected, setSelected] = useAtom(selectedAtom);
  const [rolledIndex, setRolledIndex] = useState(-1);
  const elapsedRef = useRef(0);

  const entries = text.split(/\n/).filter((e) => e != "");
  const entriesWidth = entries.length == 1 && entries[0] == "" ? 0 : clamp(entries.length, 1, 4);

  useEffect(() => {
    if (!roll) {
      setRolledIndex(-1);
      elapsedRef.current = 0;
      return;
    }

    const chooseRandom = setInterval(() => {
      const nextRollIndex = Math.floor(Math.random() * entries.length);
      if (elapsedRef.current > 2000) {
        setRoll(false);
        clearInterval(chooseRandom);

        const toSelect = [...entries];
        const nextSelected: Array<string> = [];
        for (let i = 0; i < 4; i++) {
          const selectedIndex = Math.floor(Math.random() * toSelect.length);
          if (toSelect[selectedIndex] == undefined || toSelect[selectedIndex] == "") debugger;
          nextSelected.push(toSelect[selectedIndex]);
          toSelect.splice(selectedIndex, 1);
        }

        setSelected(nextSelected);
        return;
      }

      setRolledIndex(nextRollIndex);
      console.log(nextRollIndex);
      elapsedRef.current += 100;
    }, 100);

    return () => {
      clearInterval(chooseRandom);
    };
  }, [roll, text]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    var nextText = e.target.value;
    setText(nextText);
  };

  return (
    <div className="w-dvw h-dvh bg-mauve-900 relative">
      <Overlay />
      <div className="flex justify-stretch w-full h-full">
        <div className="grow p-2 flex flex-wrap overflow-y-auto overflow-x-clip">
          {entries.map((e, i) => (
            <Entry width={entriesWidth} key={i} active={i == rolledIndex}>
              {e}
            </Entry>
          ))}
        </div>
        <InputSidebar text={text} onChange={handleChange} />
      </div>
    </div>
  );
};

export default App;
