import { useState } from "react";
import "./App.css";
import { open } from "@tauri-apps/plugin-dialog";
import { readDir } from "@tauri-apps/plugin-fs";
import CanvasItem from "./components/canvas_item";

function App() {
  const [files, setFiles] = useState<string[]>([]);

  const open_folder = async () => {
    const selectedPath = await open({
      directory: true,
      multiple: false,
      defaultPath:
        "C:\\Users\\travi\\AppData\\Roaming\\Ryujinx\\bis\\user\\save",
    });

    if (selectedPath) {
      const foundFiles: string[] = [];

      // Helper function for recursion
      const scanRecursive = async (path: string) => {
        const entries = await readDir(path);

        for (const entry of entries) {
          // Construct the full path (Tauri v2 uses entry.name)
          // If entry.parentPath isn't available, you'll join path + name
          const fullPath = `${path}/${entry.name}`;

          if (entry.isDirectory) {
            // It's a folder, dive deeper
            await scanRecursive(fullPath);
          } else if (
            entry.isFile &&
            entry.name.toLowerCase().includes("canvas")
          ) {
            // It's a file and matches your criteria
            foundFiles.push(fullPath);
          }
        }
      };

      try {
        await scanRecursive(selectedPath);
        setFiles(foundFiles);
      } catch (error) {
        console.error("Error scanning directories:", error);
      }
    }
  };

  return (
    <main className="container">
      <div className="image_container">
        {files.map((file_path, index) => (
          <CanvasItem path={file_path} key={index} />
        ))}
      </div>
      <button onClick={open_folder}>open save</button>
    </main>
  );
}

export default App;
