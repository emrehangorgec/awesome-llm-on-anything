// stories260K in plain JavaScript. A port of run.c from
// https://github.com/karpathy/llama2.c (MIT, see model/LICENSE).

export class Llama {
  constructor(modelBuffer, tokenizerBuffer) {
    const [dim, hidden, layers, heads, kvHeads, vocab, seqLen] = new Int32Array(modelBuffer, 0, 7);
    const headSize = dim / heads;
    const kvDim = headSize * kvHeads;
    Object.assign(this, { dim, hidden, layers, heads, kvHeads, vocab: Math.abs(vocab), seqLen, headSize, kvDim });

    let offset = 28;
    const take = (n) => {
      const w = new Float32Array(modelBuffer, offset, n);
      offset += n * 4;
      return w;
    };
    this.embed = take(this.vocab * dim);
    this.rmsAtt = take(layers * dim);
    this.wq = take(layers * dim * dim);
    this.wk = take(layers * dim * kvDim);
    this.wv = take(layers * dim * kvDim);
    this.wo = take(layers * dim * dim);
    this.rmsFfn = take(layers * dim);
    this.w1 = take(layers * dim * hidden);
    this.w2 = take(layers * dim * hidden);
    this.w3 = take(layers * dim * hidden);
    this.rmsFinal = take(dim);
    take(seqLen * headSize); // precomputed RoPE tables, unused
    this.classifier = vocab > 0 ? this.embed : take(this.vocab * dim);

    this.keys = new Float32Array(layers * seqLen * kvDim);
    this.values = new Float32Array(layers * seqLen * kvDim);
    this.readTokenizer(tokenizerBuffer);
  }

  readTokenizer(buffer) {
    const view = new DataView(buffer);
    const utf8 = new TextDecoder();
    this.pieces = [];
    this.scores = [];
    this.ids = new Map();
    for (let i = 0, at = 4; i < this.vocab; i++) {
      this.scores.push(view.getFloat32(at, true));
      const length = view.getInt32(at + 4, true);
      const piece = utf8.decode(new Uint8Array(buffer, at + 8, length));
      this.pieces.push(piece);
      if (!this.ids.has(piece)) this.ids.set(piece, i);
      at += 8 + length;
    }
  }

  encode(text) {
    const tokens = [1]; // BOS
    if (text) tokens.push(this.ids.get(" "));
    for (const char of text) {
      const id = this.ids.get(char);
      if (id !== undefined) tokens.push(id);
      else for (const byte of new TextEncoder().encode(char)) tokens.push(byte + 3);
    }
    for (;;) {
      let best = -Infinity, bestId, bestAt = -1;
      for (let i = 0; i < tokens.length - 1; i++) {
        const id = this.ids.get(this.pieces[tokens[i]] + this.pieces[tokens[i + 1]]);
        if (id !== undefined && this.scores[id] > best) [best, bestId, bestAt] = [this.scores[id], id, i];
      }
      if (bestAt < 0) return tokens;
      tokens.splice(bestAt, 2, bestId);
    }
  }

  decode(previous, token) {
    let piece = this.pieces[token];
    if (previous === 1 && piece.startsWith(" ")) piece = piece.slice(1);
    const byte = /^<0x([0-9A-F]{2})>$/.exec(piece);
    return byte ? String.fromCharCode(parseInt(byte[1], 16)) : piece;
  }

  forward(token, pos) {
    const { dim, hidden, layers, heads, kvHeads, headSize, kvDim, seqLen } = this;
    const x = this.embed.slice(token * dim, (token + 1) * dim);
    const repeat = heads / kvHeads;

    for (let l = 0; l < layers; l++) {
      const cache = l * seqLen * kvDim;
      let h = rmsNorm(x, this.rmsAtt, l * dim);
      const q = matmul(this.wq, l * dim * dim, h, dim);
      const k = matmul(this.wk, l * dim * kvDim, h, kvDim);
      const v = matmul(this.wv, l * dim * kvDim, h, kvDim);

      for (let i = 0; i < dim; i += 2) {
        const angle = pos / Math.pow(10000, (i % headSize) / headSize);
        rotate(q, i, angle);
        if (i < kvDim) rotate(k, i, angle);
      }
      this.keys.set(k, cache + pos * kvDim);
      this.values.set(v, cache + pos * kvDim);

      const out = new Float32Array(dim);
      for (let head = 0; head < heads; head++) {
        const qAt = head * headSize;
        const kvAt = cache + Math.floor(head / repeat) * headSize;
        const att = new Float32Array(pos + 1);
        for (let t = 0; t <= pos; t++) {
          let score = 0;
          for (let i = 0; i < headSize; i++) score += q[qAt + i] * this.keys[kvAt + t * kvDim + i];
          att[t] = score / Math.sqrt(headSize);
        }
        softmax(att);
        for (let t = 0; t <= pos; t++)
          for (let i = 0; i < headSize; i++) out[qAt + i] += att[t] * this.values[kvAt + t * kvDim + i];
      }
      const attended = matmul(this.wo, l * dim * dim, out, dim);
      for (let i = 0; i < dim; i++) x[i] += attended[i];

      h = rmsNorm(x, this.rmsFfn, l * dim);
      const a = matmul(this.w1, l * dim * hidden, h, hidden);
      const b = matmul(this.w3, l * dim * hidden, h, hidden);
      for (let i = 0; i < hidden; i++) a[i] = (a[i] / (1 + Math.exp(-a[i]))) * b[i];
      const fed = matmul(this.w2, l * dim * hidden, a, dim);
      for (let i = 0; i < dim; i++) x[i] += fed[i];
    }
    return matmul(this.classifier, 0, rmsNorm(x, this.rmsFinal, 0), this.vocab);
  }

  // Returns the generated pieces, without the prompt.
  generate(prompt, { steps = 256, temperature = 0.9, topP = 0.9, random = Math.random } = {}) {
    const promptTokens = this.encode(prompt);
    const pieces = [];
    let token = promptTokens[0];
    for (let pos = 0; pos < Math.min(steps, this.seqLen); pos++) {
      const logits = this.forward(token, pos);
      const generating = pos + 1 >= promptTokens.length;
      const next = generating ? sample(logits, temperature, topP, random) : promptTokens[pos + 1];
      if (next === 1) break;
      if (generating) pieces.push(this.decode(token, next));
      token = next;
    }
    return pieces;
  }
}

function matmul(w, offset, x, rows) {
  const out = new Float32Array(rows);
  const cols = x.length;
  for (let r = 0, at = offset; r < rows; r++) {
    let sum = 0;
    for (let c = 0; c < cols; c++) sum += w[at++] * x[c];
    out[r] = sum;
  }
  return out;
}

function rmsNorm(x, weight, offset) {
  let sum = 0;
  for (const value of x) sum += value * value;
  const scale = 1 / Math.sqrt(sum / x.length + 1e-5);
  return x.map((value, i) => value * weight[offset + i] * scale);
}

function rotate(vector, i, angle) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const a = vector[i], b = vector[i + 1];
  vector[i] = a * cos - b * sin;
  vector[i + 1] = a * sin + b * cos;
}

function softmax(x) {
  let max = -Infinity, sum = 0;
  for (const value of x) max = Math.max(max, value);
  for (let i = 0; i < x.length; i++) sum += x[i] = Math.exp(x[i] - max);
  for (let i = 0; i < x.length; i++) x[i] /= sum;
}

function sample(logits, temperature, topP, random) {
  if (temperature === 0) return logits.indexOf(Math.max(...logits));
  const probs = logits.map((value) => value / temperature);
  softmax(probs);
  const order = [...probs.keys()].sort((a, b) => probs[b] - probs[a]);
  let kept = 0, total = 0;
  while (kept < order.length && total <= topP) total += probs[order[kept++]];
  let pick = random() * total;
  for (let i = 0; i < kept; i++) if ((pick -= probs[order[i]]) < 0) return order[i];
  return order[kept - 1];
}
