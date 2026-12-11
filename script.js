// 1. 5x5 Matrix Generate Karne Ka Function
function generateMatrix(key) {
  key = key.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I');
  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"; // J excluded
  let seen = new Set();
  let matrix = [];

  for (let char of key + alphabet) {
    if (!seen.has(char)) {
      seen.add(char);
      matrix.push(char);
    }
  }
  return matrix; // 25 letters array
}

// 2. Screen Par Live 5x5 Grid Dikhane Ka Function
function renderMatrix() {
  const key = document.getElementById("keyInput").value || "MONARCHY";
  const cleanKey = new Set(key.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I'));
  const matrix = generateMatrix(key);
  const gridDiv = document.getElementById("matrixGrid");
  gridDiv.innerHTML = "";

  matrix.forEach(letter => {
    const cell = document.createElement("div");
    cell.className = "cell" + (cleanKey.has(letter) ? " key-letter" : "");
    cell.textContent = letter === "I" ? "I/J" : letter;
    gridDiv.appendChild(cell);
  });
}

// 3. Text Ko Digraphs (Pairs) Mein Todna
function prepareDigraphs(text, isEncrypt) {
  text = text.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I');
  if (!isEncrypt) {
    let pairs = [];
    for (let i = 0; i < text.length; i += 2) {
      pairs.push(text.slice(i, i + 2));
    }
    return pairs;
  }

  let pairs = [];
  let i = 0;
  while (i < text.length) {
    let a = text[i];
    let b = text[i + 1];
    if (!b) {
      pairs.push(a + "X");
      i += 1;
    } else if (a === b) {
      pairs.push(a + "X");
      i += 1;
    } else {
      pairs.push(a + b);
      i += 2;
    }
  }
  return pairs;
}

// 4. Encrypt / Decrypt Main Logic
function runCipher(mode) {
  const key = document.getElementById("keyInput").value || "MONARCHY";
  const text = document.getElementById("textInput").value;
  if (!text.trim()) {
    alert("Pehle koi text enter karein!");
    return;
  }

  const isEncrypt = mode === "encrypt";
  const shift = isEncrypt ? 1 : 4; // +1 for encrypt, -1 (mod 5 = +4) for decrypt
  const matrix = generateMatrix(key);
  const pairs = prepareDigraphs(text, isEncrypt);

  document.getElementById("digraphBox").textContent = "Prepared Pairs: " + pairs.join("  ");

  let result = "";
  for (let pair of pairs) {
    if (pair.length < 2) continue;
    let idx1 = matrix.indexOf(pair[0]);
    let idx2 = matrix.indexOf(pair[1]);

    let r1 = Math.floor(idx1 / 5), c1 = idx1 % 5;
    let r2 = Math.floor(idx2 / 5), c2 = idx2 % 5;

    if (r1 === r2) {
      // Same Row Rule
      result += matrix[r1 * 5 + ((c1 + shift) % 5)];
      result += matrix[r2 * 5 + ((c2 + shift) % 5)];
    } else if (c1 === c2) {
      // Same Column Rule
      result += matrix[((r1 + shift) % 5) * 5 + c1];
      result += matrix[((r2 + shift) % 5) * 5 + c2];
    } else {
      // Rectangle Rule
      result += matrix[r1 * 5 + c2];
      result += matrix[r2 * 5 + c1];
    }
  }

  document.getElementById("outputBox").textContent = (isEncrypt ? "Ciphertext: " : "Plaintext: ") + result;
}

// 5. Cryptanalysis: Digraph Frequency Attack Simulator
function runFrequencyAttack() {
  const outputText = document.getElementById("outputBox").textContent.replace(/^(Ciphertext:|Plaintext:)\s*/, '').trim();
  if (!outputText || outputText === "Result will appear here...") {
    document.getElementById("attackResult").textContent = "Pehle upar koi message Encrypt karein!";
    return;
  }

  let freq = {};
  let totalPairs = 0;
  for (let i = 0; i < outputText.length - 1; i += 2) {
    let pair = outputText.slice(i, i + 2);
    freq[pair] = (freq[pair] || 0) + 1;
    totalPairs++;
  }

  let sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  let report = `Total Digraphs Analyzed: ${totalPairs}\nTop Frequent Ciphertext Pairs (compared against common English pairs TH, HE, IN, ER):\n\n`;
  sorted.slice(0, 6).forEach(([pair, count]) => {
    let pct = ((count / totalPairs) * 100).toFixed(1);
    report += `• Pair [${pair}]: ${count} times (${pct}%)\n`;
  });

  document.getElementById("attackResult").innerText = report;
}

// Page load hote hi default matrix render karein
window.onload = renderMatrix;