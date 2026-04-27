/**
 * Generates an SHA-256 hash of a File or Blob.
 */
export async function getSHA256(file: File | Blob): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Generates a basic Perceptual Hash (aHash) of an Image.
 * Resizes to 8x8, grayscales, and compares to mean.
 */
export async function getPHash(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('Could not get canvas context');

      // 1. Resize to 8x8
      canvas.width = 8;
      canvas.height = 8;
      ctx.drawImage(img, 0, 0, 8, 8);

      // 2. Grayscale and compute mean
      const imageData = ctx.getImageData(0, 0, 8, 8);
      const data = imageData.data;
      let grayValues = [];
      let sum = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const gray = (r + g + b) / 3;
        grayValues.push(gray);
        sum += gray;
      }

      const mean = sum / 64;

      // 3. Generate bitstring
      let hash = "";
      for (let i = 0; i < grayValues.length; i++) {
        hash += grayValues[i] >= mean ? "1" : "0";
      }

      // Convert bitstring to hex for shorter representation
      let hexHash = "";
      for (let i = 0; i < hash.length; i += 4) {
        const chunk = hash.substring(i, i + 4);
        hexHash += parseInt(chunk, 2).toString(16);
      }

      resolve(hexHash);
    };
    img.onerror = reject;
    const url = URL.createObjectURL(file);
    img.src = url;
  });
}

/**
 * Calculates similarity between two pHashes (Hamming distance).
 * Returns percentage (0 to 100).
 */
export function getSimilarity(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) return 0;
  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    const h1 = parseInt(hash1[i], 16).toString(2).padStart(4, '0');
    const h2 = parseInt(hash2[i], 16).toString(2).padStart(4, '0');
    for (let j = 0; j < 4; j++) {
      if (h1[j] !== h2[j]) distance++;
    }
  }
  const totalBits = hash1.length * 4;
  return Math.max(0, 100 - (distance / totalBits) * 100);
}
