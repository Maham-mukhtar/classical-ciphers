const cipherConfigs = {
  caesar: {
    desc: "Caesar / Shift Cipher: Shifts each alphabet letter forward or backward by a fixed numeric key (0–25).",
    label: "Shift Value (0 - 25)",
    placeholder: "e.g., 3",
    defaultVal: "3",
    hint: "Enter a number between 0 and 25.",
    showKey: true,
    limitations: [
      "Tiny Keyspace: Only 25 possible shifts exist, making Brute-Force attacks trivial in milliseconds.",
      "Frequency Vulnerability: Preserves single-letter frequency distribution (e.g., 'E' remains the most frequent letter).",
      "No Diffusion: Identical plaintext letters always map to the exact same ciphertext letter."
    ]
  },
  rot13: {
    desc: "ROT13 Cipher: Special case of Caesar cipher with a fixed shift of 13. Encryption and decryption use the exact same operation.",
    label: "Fixed Shift",
    placeholder: "13",
    defaultVal: "13",
    hint: "No key needed — shift is always 13.",
    showKey: false,
    limitations: [
      "Zero Key Secrecy: The shift is fixed at 13, so anyone who knows the algorithm can immediately decode it.",
      "Involutory Property: Applying ROT13 twice restores the original text; provides obfuscation, not real security.",
      "Vulnerable to Frequency Analysis: Single-letter patterns remain completely intact."
    ]
  },
  playfair: {
    desc: "Playfair Cipher: Encrypts digraphs (pairs of letters) using a 5×5 key matrix where I and J share a cell.",
    label: "Secret Keyword",
    placeholder: "e.g., MONARCHY",
    defaultVal: "MONARCHY",
    hint: "Letters only. Duplicate letters are automatically ignored.",
    showKey: true,
    limitations: [
      "Digraph Frequency Analysis: While single-letter frequency is flattened, 600 possible two-letter pairs (digraphs like TH, HE) can still be analyzed.",
      "I/J Ambiguity: Merging I and J into one cell causes slight ambiguity during decryption (e.g., 'JAIL' vs 'IAIL').",
      "Padding Artifacts: Extra 'X' characters inserted between duplicate letters distort message length and reveal structure."
    ]
  },
  vigenere: {
    desc: "Vigenère Cipher: Polyalphabetic substitution cipher that applies different Caesar shifts based on a repeating keyword.",
    label: "Keyword",
    placeholder: "e.g., LEMON",
    defaultVal: "LEMON",
    hint: "Enter alphabetic keyword (A-Z).",
    showKey: true,
    limitations: [
      "Periodic Key Repetition: Because the keyword repeats, Kasiski Examination and Index of Coincidence can determine the key length.",
      "Sub-Cipher Breaking: Once key length N is found, the ciphertext splits into N independent Caesar ciphers.",
      "Known-Plaintext Attack: Knowing a small portion of plaintext directly reveals the repeating key characters."
    ]
  },
  hill: {
    desc: "Hill Cipher (2×2): Linear algebra cipher multiplying pairs of letters by a 2×2 invertible key matrix mod 26.",
    label: "4-Letter Key (or 4 numbers separated by spaces)",
    placeholder: "e.g., HILL or 3 3 2 5",
    defaultVal: "HILL",
    hint: "Must form an invertible matrix mod 26 (e.g., HILL or 3 3 2 5).",
    showKey: true,
    limitations: [
      "Vulnerable to Known-Plaintext Attack: Because it is purely linear, knowing just 4 plaintext-ciphertext letter pairs lets an attacker solve for the 2×2 key matrix.",
      "Invertibility Requirement: Not every 2×2 matrix works — its determinant must be coprime to 26 (gcd(det, 26) = 1).",
      "No Non-Linearity: Lacks modern substitution-permutation diffusion across blocks."
    ]
  },
  railfence: {
    desc: "Rail Fence Cipher: Transposition cipher that writes plaintext diagonally in a zig-zag pattern across N rails.",
    label: "Number of Rails (2 - 10)",
    placeholder: "e.g., 3",
    defaultVal: "3",
    hint: "Enter number of rows/rails (minimum 2).",
    showKey: true,
    limitations: [
      "Extremely Small Keyspace: Number of rails cannot exceed message length, making brute-force testing effortless.",
      "Unchanged Letter Frequencies: Transposition only reorders letters; exact letter counts match normal English.",
      "Predictable Geometric Pattern: Anagramming and rail-period guessing quickly reconstruct the original text."
    ]
  },
  columnar: {
    desc: "Columnar Transposition: Writes text in rows of keyword length and reads columns in alphabetical order of the keyword.",
    label: "Keyword",
    placeholder: "e.g., HACK",
    defaultVal: "HACK",
    hint: "Enter keyword (e.g., HACK or ZEBRA).",
    showKey: true,
    limitations: [
      "Preserves Single-Letter Frequency: Since characters are not substituted, vowel/consonant ratios stay identical to plaintext.",
      "Anagramming Attacks: Cryptanalysts test column widths (factors of ciphertext length) and align high-frequency digraphs.",
      "Padding Leakage: Trailing 'X' padding characters at the end of columns reveal the exact grid dimensions."
    ]
  },
  xor: {
    desc: "XOR (Exclusive-OR) Cipher: Bitwise XOR between message characters and repeating key characters. Output is shown in Hex for Encryption; paste Hex to Decrypt.",
    label: "XOR Secret Key",
    placeholder: "e.g., KEY",
    defaultVal: "KEY",
    hint: "Any text key. Encrypt outputs Hex pairs (e.g., 03 1A); Decrypt accepts Hex pairs.",
    showKey: true,
    limitations: [
      "Key Reuse Vulnerability: If the same key encrypts two messages (C1 ⊕ C2 = P1 ⊕ P2), the key cancels out completely (Crib-Dragging attack).",
      "Repeating Key Pattern: Short keys repeat periodically, allowing statistical frequency analysis at key-length intervals.",
      "Null-Byte Leakage: XORing a key character with 0x00 exposes the raw key byte directly in the ciphertext."
    ]
  },
  vernam: {
    desc: "Vernam Cipher (One-Time Pad): Combines plaintext letters with a random key of equal or longer length modulo 26.",
    label: "One-Time Pad Key (Length ≥ Plaintext)",
    placeholder: "e.g., XMCKL",
    defaultVal: "XMCKL",
    hint: "Key letters must be at least as long as the alphabetic plaintext.",
    showKey: true,
    limitations: [
      "Key Distribution Problem: The secret key must be as long as the message and shared securely beforehand.",
      "Strict One-Time Use Rule: Reusing a pad even once completely destroys its Perfect Secrecy.",
      "True Randomness Required: If the key is generated using a predictable PRNG instead of true randomness, it becomes breakable."
    ]
  },
  running: {
    desc: "Book / Running Key Cipher: Uses a long passage from a book or text as a non-repeating polyalphabetic key.",
    label: "Book Passage / Running Key Text",
    placeholder: "e.g., ITWASTHEBESTOFTIMESITWASTHEWORSTOFTIMES",
    defaultVal: "THEQUICKBROWNFOXJUMPSOVERTHELAZYDOG",
    hint: "Enter a long sentence or book excerpt (must be ≥ message length).",
    showKey: true,
    limitations: [
      "Non-Random Key Language: Unlike a One-Time Pad, book text contains predictable English words and letter frequencies (high E, T, A, O).",
      "Probable-Word Attack: Guessing common words in either the message or the book text simultaneously reveals both.",
      "Book Identification Risk: If an attacker identifies the source book, the entire cipher collapses."
    ]
  }
};

function updateUI() {
  const type = document.getElementById("cipherSelect").value;
  const cfg = cipherConfigs[type];
  document.getElementById("cipherDesc").textContent = cfg.desc;
  document.getElementById("keyLabel").textContent = cfg.label;
  document.getElementById("keyInput").placeholder = cfg.placeholder;
  document.getElementById("keyInput").value = cfg.defaultVal;
  document.getElementById("keyHint").textContent = cfg.hint;
  document.getElementById("keyGroup").style.display = cfg.showKey ? "block" : "none";
  document.getElementById("outputBox").textContent = "Result will appear here...";
  document.getElementById("freqSection").style.display = "none";

  // Update limitations list
  const limList = document.getElementById("limitationList");
  limList.innerHTML = cfg.limitations.map((item) => `<li>${item}</li>`).join("");

  renderVisual();
}

function renderVisual() {
  const type = document.getElementById("cipherSelect").value;
  const key = document.getElementById("keyInput").value;
  const visual = document.getElementById("visualSection");
  visual.innerHTML = "";

  if (type === "playfair") {
    const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
    const seen = new Set();
    const matrix = [];
    for (let ch of cleanKey + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
      if (!seen.has(ch)) {
        seen.add(ch);
        matrix.push(ch);
      }
    }
    let html = "<label>Live 5×5 Key Matrix (I/J Merged)</label><div class='matrix-grid'>";
    matrix.forEach((ch) => {
      const isKey = cleanKey.includes(ch);
      html += `<div class="matrix-cell ${isKey ? "key-char" : ""}">${ch === "I" ? "I/J" : ch}</div>`;
    });
    html += "</div>";
    visual.innerHTML = html;
  } else if (type === "hill") {
    const nums = parseHillKey(key);
    if (nums) {
      visual.innerHTML = `<label>2×2 Key Matrix</label>
        <table class="table-preview" style="width:140px;">
          <tr><td>${nums[0]}</td><td>${nums[1]}</td></tr>
          <tr><td>${nums[2]}</td><td>${nums[3]}</td></tr>
        </table>`;
    }
  }
}

function renderFrequency(text) {
  const freqSection = document.getElementById("freqSection");
  const freqBars = document.getElementById("freqBars");
  const clean = text.toUpperCase().replace(/[^A-Z0-9]/g, "");

  if (!clean || text.startsWith("Error:") || text.startsWith("Please enter")) {
    freqSection.style.display = "none";
    return;
  }

  const counts = {};
  for (let ch of clean) {
    counts[ch] = (counts[ch] || 0) + 1;
  }

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const total = clean.length;

  freqBars.innerHTML = sorted
    .map(([ch, count]) => {
      const pct = ((count / total) * 100).toFixed(1);
      return `
        <div class="freq-item">
          <div class="freq-char">${ch}</div>
          <div class="freq-bar-bg">
            <div class="freq-bar-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="freq-count">${count} (${pct}%)</div>
        </div>
      `;
    })
    .join("");

  freqSection.style.display = "block";
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function caesarCipher(text, shift, decrypt) {
  const s = decrypt ? -shift : shift;
  return text.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(mod(c.charCodeAt(0) - base + s, 26) + base);
  });
}

function playfairCipher(text, key, decrypt) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  const seen = new Set();
  const grid = [];
  for (let ch of cleanKey + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
    if (!seen.has(ch)) {
      seen.add(ch);
      grid.push(ch);
    }
  }
  const pos = (ch) => {
    const idx = grid.indexOf(ch);
    return [Math.floor(idx / 5), idx % 5];
  };

  let cleanText = text.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  if (!cleanText) return "Please enter alphabetic text.";

  let pairs = [];
  if (!decrypt) {
    let i = 0;
    while (i < cleanText.length) {
      let a = cleanText[i];
      let b = cleanText[i + 1];
      if (!b || a === b) {
        pairs.push([a, "X"]);
        i++;
      } else {
        pairs.push([a, b]);
        i += 2;
      }
    }
  } else {
    if (cleanText.length % 2 !== 0) cleanText += "X";
    for (let i = 0; i < cleanText.length; i += 2) {
      pairs.push([cleanText[i], cleanText[i + 1]]);
    }
  }

  const dir = decrypt ? -1 : 1;
  return pairs.map(([a, b]) => {
    let [r1, c1] = pos(a);
    let [r2, c2] = pos(b);
    if (r1 === r2) {
      return grid[r1 * 5 + mod(c1 + dir, 5)] + grid[r2 * 5 + mod(c2 + dir, 5)];
    } else if (c1 === c2) {
      return grid[mod(r1 + dir, 5) * 5 + c1] + grid[mod(r2 + dir, 5) * 5 + c2];
    } else {
      return grid[r1 * 5 + c2] + grid[r2 * 5 + c1];
    }
  }).join(" ");
}

function polyAlphaCipher(text, key, decrypt, strictLength = false) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  const cleanLetters = text.replace(/[^a-zA-Z]/g, "");
  if (!cleanKey) return "Error: Key must contain letters (A-Z).";
  if (strictLength && cleanKey.length < cleanLetters.length) {
    return `Error: Key length (${cleanKey.length}) must be ≥ message letters (${cleanLetters.length}).`;
  }

  let kIdx = 0;
  return text.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= "Z" ? 65 : 97;
    const shift = cleanKey.charCodeAt(kIdx % cleanKey.length) - 65;
    kIdx++;
    const s = decrypt ? -shift : shift;
    return String.fromCharCode(mod(c.charCodeAt(0) - base + s, 26) + base);
  });
}

function parseHillKey(key) {
  const nums = key.trim().split(/[\s,]+/).map(Number);
  if (nums.length === 4 && nums.every((n) => !isNaN(n))) return nums.map((n) => mod(n, 26));
  const letters = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (letters.length === 4) return [...letters].map((c) => c.charCodeAt(0) - 65);
  return null;
}

function modInverse(a, m) {
  a = mod(a, m);
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) return x;
  }
  return -1;
}

function hillCipher(text, key, decrypt) {
  const m = parseHillKey(key);
  if (!m) return "Error: Enter 4 letters (e.g., HILL) or 4 numbers (e.g., 3 3 2 5).";
  const det = mod(m[0] * m[3] - m[1] * m[2], 26);
  const detInv = modInverse(det, 26);
  if (detInv === -1) return "Error: Key matrix is not invertible mod 26. Try 'HILL' or '3 3 2 5'.";

  let mat = m;
  if (decrypt) {
    mat = [
      mod(m[3] * detInv, 26),
      mod(-m[1] * detInv, 26),
      mod(-m[2] * detInv, 26),
      mod(m[0] * detInv, 26)
    ];
  }

  let clean = text.toUpperCase().replace(/[^A-Z]/g, "");
  if (!clean) return "Please enter alphabetic text.";
  if (clean.length % 2 !== 0) clean += "X";

  let res = "";
  for (let i = 0; i < clean.length; i += 2) {
    const p1 = clean.charCodeAt(i) - 65;
    const p2 = clean.charCodeAt(i + 1) - 65;
    const c1 = mod(mat[0] * p1 + mat[1] * p2, 26);
    const c2 = mod(mat[2] * p1 + mat[3] * p2, 26);
    res += String.fromCharCode(c1 + 65) + String.fromCharCode(c2 + 65);
  }
  return res;
}

function railFenceCipher(text, rails, decrypt) {
  if (rails < 2 || rails > 15) return "Error: Rails must be between 2 and 15.";
  const clean = text.replace(/\s+/g, "");
  if (!clean) return "Please enter text.";

  if (!decrypt) {
    const fence = Array.from({ length: rails }, () => []);
    let rail = 0, dir = 1;
    for (let ch of clean) {
      fence[rail].push(ch);
      rail += dir;
      if (rail === 0 || rail === rails - 1) dir = -dir;
    }
    return fence.flat().join("");
  } else {
    const pattern = [];
    let rail = 0, dir = 1;
    for (let i = 0; i < clean.length; i++) {
      pattern.push(rail);
      rail += dir;
      if (rail === 0 || rail === rails - 1) dir = -dir;
    }
    const fence = Array.from({ length: rails }, () => []);
    let idx = 0;
    for (let r = 0; r < rails; r++) {
      for (let i = 0; i < clean.length; i++) {
        if (pattern[i] === r) fence[r].push(clean[idx++]);
      }
    }
    return pattern.map((r) => fence[r].shift()).join("");
  }
}

function columnarCipher(text, key, decrypt) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!cleanKey) return "Error: Enter an alphabetic keyword.";
  const cols = cleanKey.length;
  const order = [...cleanKey]
    .map((ch, i) => ({ ch, i }))
    .sort((a, b) => a.ch.localeCompare(b.ch) || a.i - b.i)
    .map((obj) => obj.i);

  const clean = text.replace(/\s+/g, "");
  if (!clean) return "Please enter text.";
  const rows = Math.ceil(clean.length / cols);

  if (!decrypt) {
    const padded = clean.padEnd(rows * cols, "X");
    let out = "";
    for (let c of order) {
      for (let r = 0; r < rows; r++) {
        out += padded[r * cols + c];
      }
    }
    return out;
  } else {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(""));
    let idx = 0;
    for (let c of order) {
      for (let r = 0; r < rows; r++) {
        if (idx < clean.length) grid[r][c] = clean[idx++];
      }
    }
    return grid.flat().join("");
  }
}

function xorCipher(text, key, decrypt) {
  if (!key) return "Error: Enter a secret key.";
  if (!decrypt) {
    let hex = [];
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      hex.push(code.toString(16).toUpperCase().padStart(2, "0"));
    }
    return hex.join(" ");
  } else {
    const bytes = text.trim().split(/\s+/);
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      const val = parseInt(bytes[i], 16);
      if (isNaN(val)) return "Error: For XOR decryption, paste space-separated Hex pairs (e.g., 03 1A 05).";
      out += String.fromCharCode(val ^ key.charCodeAt(i % key.length));
    }
    return out;
  }
}

function processCipher(mode) {
  const type = document.getElementById("cipherSelect").value;
  const key = document.getElementById("keyInput").value;
  const text = document.getElementById("textInput").value;
  const decrypt = mode === "decrypt";
  let result = "";

  switch (type) {
    case "caesar":
      result = caesarCipher(text, parseInt(key) || 0, decrypt);
      break;
    case "rot13":
      result = caesarCipher(text, 13, decrypt);
      break;
    case "playfair":
      result = playfairCipher(text, key, decrypt);
      break;
    case "vigenere":
      result = polyAlphaCipher(text, key, decrypt, false);
      break;
    case "hill":
      result = hillCipher(text, key, decrypt);
      break;
    case "railfence":
      result = railFenceCipher(text, parseInt(key) || 3, decrypt);
      break;
    case "columnar":
      result = columnarCipher(text, key, decrypt);
      break;
    case "xor":
      result = xorCipher(text, key, decrypt);
      break;
    case "vernam":
      result = polyAlphaCipher(text, key, decrypt, true);
      break;
    case "running":
      result = polyAlphaCipher(text, key, decrypt, true);
      break;
  }

  document.getElementById("outputBox").textContent = result;
  renderFrequency(result);
}

function clearAll() {
  document.getElementById("textInput").value = "";
  document.getElementById("outputBox").textContent = "Result will appear here...";
  document.getElementById("freqSection").style.display = "none";
}

// Initialize on page load
updateUI();