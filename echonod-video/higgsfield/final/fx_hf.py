"""강조 순간(건넨다/담는다/함께 듣는다/추억한다)에 임팩트 사운드를 얹는다.
# 먼저: python3 higgsfield/final/music_hf.py higgsfield/final/music_base_hf.wav
higgsfield 최종 편집본 타이밍"""
import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
sr, d = w.read('higgsfield/final/music_base_hf.wav'); x = d.astype(np.float64) / 32768
HITS = [3.1, 7.3, 13.1, 16.55, 20.15, 22.43, 24.45]  # 다이브·건넴·담음·기록+1·조합·차가 폰 속으로·남긴 자리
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
# 타이핑: 글자마다 짧은 키 클릭
MSGN, T0, T1 = 13, 5.75, 6.95
TAPS = [T0 + (k + 1) * (T1 - T0) / MSGN for k in range(MSGN)] + [4.6, 4.95, 5.25]
for k, tt in enumerate(TAPS):
    m = int(.05 * sr); t = np.arange(m) / sr
    c = lfilter(*butter(2, [2500 / (sr / 2), 7000 / (sr / 2)], 'band'), rng.standard_normal(m)) * np.exp(-t * 140) * .5
    c += np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) * .06
    j = int(tt * sr); fx[j:j + m] += c[:, None] * (1 if k % 2 else .8)
# 종이비행기: 좌→우로 지나가는 긴 바람 소리
a, b = int(7.4 * sr), int(8.7 * sr); n = b - a
nz = rng.standard_normal(n); seg = np.zeros(n)
for k in range(8):
    p, q = k * n // 8, (k + 1) * n // 8
    f = 1200 + 2600 * np.sin(np.pi * (k + .5) / 8)
    seg[p:q] = lfilter(*butter(2, [f * .6 / (sr / 2), f * 1.5 / (sr / 2)], 'band'), nz)[p:q]
env = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5 * .3
pan = np.linspace(0, 1, n)
fx[a:b, 0] += seg * env * np.cos(pan * np.pi / 2) * 1.3
fx[a:b, 1] += seg * env * np.sin(pan * np.pi / 2) * 1.3
# 차 디스플레이에 노래가 도착(12.55) + 아빠가 반응(13.125): 맑은 차임
for t0, fs in [(10.5, (784.0, 1174.7)), (11.25, (1046.5, 1568.0)), (11.4, (1318.5, 2093.0))]:
    m = int(1.4 * sr); t = np.arange(m) / sr
    ch = sum(np.sin(2 * np.pi * f * t) * a for f, a in zip(fs, (.22, .12))) * np.exp(-t * 3.2) * (1 - np.exp(-t * 400))
    j = int(t0 * sr); L = min(m, len(x) - j); fx[j:j + L, 0] += ch[:L]; fx[j:j + L, 1] += ch[:L]
x[:, 0] *= duck; x[:, 1] *= duck
x += fx
x /= max(1, np.abs(x).max() / .97)
w.write('higgsfield/final/music_hf.wav', sr, (x * 32767).astype(np.int16))
print('ok', np.abs(x).max())
