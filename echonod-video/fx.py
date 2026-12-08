"""강조 순간(건넨다/담는다/함께 듣는다/추억한다)에 임팩트 사운드를 얹는다.
music_base.wav → music.wav"""
import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
sr, d = w.read('music_base.wav'); x = d.astype(np.float64) / 32768
HITS = [7.5, 11.25, 16.640625, 23.275]
rng = np.random.default_rng(7)
fx = np.zeros_like(x)
duck = np.ones(len(x))
for H in HITS:
    # 직전 0.45초: 올라가는 바람 소리 (밴드패스 노이즈 스윕)
    n = int(.45 * sr); i0 = int(H * sr) - n
    noise = rng.standard_normal(n)
    seg = np.zeros(n)
    for k in range(6):
        a, b = k * n // 6, (k + 1) * n // 6
        f = 800 + 5000 * (k / 5) ** 2
        bb, aa = butter(2, [f / (sr / 2) * .7, min(.99, f / (sr / 2) * 1.4)], 'band')
        seg[a:b] = lfilter(bb, aa, noise)[a:b]
    seg *= np.linspace(0, 1, n) ** 2.5 * .35
    fx[i0:i0 + n] += seg[:, None]
    # 순간: 낮게 떨어지는 쿵 + 클릭 + 짧은 꼬리
    m = int(1.1 * sr); t = np.arange(m) / sr
    freq = 42 + 90 * np.exp(-t * 18)
    boom = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t * 3.2) * .75
    click = rng.standard_normal(m) * np.exp(-t * 260) * .35
    tail_n = lfilter(*butter(2, 3000 / (sr / 2), 'high'), rng.standard_normal(m)) * np.exp(-t * 6) * .08
    j = int(H * sr); L = min(m, len(x) - j)
    fx[j:j + L, 0] += (boom + click + tail_n)[:L]; fx[j:j + L, 1] += (boom + click + tail_n * .8)[:L]
    # 음악은 잠깐 물러섬
    dk = 1 - .45 * np.exp(-((np.arange(len(x)) / sr - H - .25) / .35) ** 2)
    duck *= dk
x[:, 0] *= duck; x[:, 1] *= duck
x += fx
x /= max(1, np.abs(x).max() / .97)
w.write('music.wav', sr, (x * 32767).astype(np.int16))
print('ok', np.abs(x).max())
