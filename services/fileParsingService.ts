/**
 * Simulates parsing of various file formats.
 * In a real app, this would use pdfjs-dist, mammoth, etc.
 * Here we use standard FileReader for text-based files.
 */
export const parseFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === 'string') {
        resolve(result);
      } else {
        reject(new Error("Failed to read file content as text."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Error reading file."));
    };

    // For this demo, we assume files are text-readable (txt, md, json, csv, code)
    // Real PDF parsing is not possible without external heavy libraries in this environment.
    reader.readAsText(file);
  });
};