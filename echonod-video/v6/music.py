"""ECHO NOD 35초 영상용 배경음악 합성 (128 BPM, 약 21마디 = 40초).
  6    : 차 안 탑승 장면 — 킥 빠진 브레이크다운 → 7마디에 다시 들어옴

구성 (마디 단위, 1마디 = 1.875초)
  0-1  : 인트로 빌드 (아르페지오 + 하이햇 + 스네어 롤 + 라이저)
  2-13 : 메인 그루브 (킥, 클랩, 오프비트 베이스, 코드 스탭, 아르페지오)
  12   : 마디 끝 라이저 → 14 마디 드롭 (로고 직전)
  14-15: 마지막 그루브 → 30초에서 코드 링아웃
"""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
import sys

SR = 44100
BPM = 128 / 1.09375  # 영상을 1.09375배 느리게 → 마디가 장면 전환에 그대로 맞음
BEAT = 60 / BPM
BAR = BEAT * 4
OFF = 0.0  # 음악 0.65초 지점부터 사용 → 마디 2(드롭)가 영상 3.1초(다이브)에 맞음
DUR = 35.0 + OFF
N = int(SR * DUR)
rng = np.random.default_rng(7)
out = np.zeros((N, 2))


def t_arr(sec):
    return np.arange(int(sec * SR)) / SR


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    out[i : i + len(sig), 0] += sig * gain * l * 1.414
    out[i : i + len(sig), 1] += sig * gain * r * 1.414


def filt(x, kind, f):
    sos = butter(2, f, btype=kind, fs=SR, output="sos")
    return sosfilt(sos, x)


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


def saw(f, t):
    return 2 * ((f * t) % 1) - 1


# ---------- 악기 ----------
def kick():
    t = t_arr(0.35)
    f = 48 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7.5)
    s += 0.35 * np.exp(-t * 200) * rng.standard_normal(len(t)) * 0.3
    return np.tanh(s * 1.6)


def clap():
    t = t_arr(0.28)
    n = rng.standard_normal(len(t))
    env = np.exp(-t * 22)
    for d in (0.0, 0.011, 0.022):
        env += 0.6 * np.exp(-np.maximum(t - d, 0) * 140) * (t >= d)
    return filt(n * env, "bandpass", [900, 2600]) * 1.4


def hat(open_=False):
    t = t_arr(0.22 if open_ else 0.05)
    n = rng.standard_normal(len(t))
    env = np.exp(-t * (14 if open_ else 90))
    return filt(n * env, "highpass", 7500) * 0.6


def snare():
    t = t_arr(0.18)
    n = filt(rng.standard_normal(len(t)), "bandpass", [1500, 6000])
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return (n * np.exp(-t * 25) + 0.5 * tone) * 0.8


def pluck(note, length=0.16):
    t = t_arr(length)
    f = midi(note)
    s = 0.6 * np.sign(np.sin(2 * np.pi * f * t)) + 0.4 * saw(f * 1.005, t)
    s = filt(s, "lowpass", 4200)
    return s * np.exp(-t * 18)


def supersaw(notes, length, cutoff=3200):
    t = t_arr(length)
    s = np.zeros(len(t))
    for n in notes:
        f = midi(n)
        for d in (-0.12, -0.05, 0, 0.05, 0.12):
            s += saw(f * 2 ** (d / 12), t + rng.random() / f)
    s /= len(notes) * 5
    s = filt(s, "lowpass", cutoff)
    a = np.minimum(t / 0.005, 1)
    rel = np.clip((length - t) / 0.04, 0, 1)
    return s * a * rel * np.exp(-t * 2.5)


def bass(note, length):
    t = t_arr(length)
    f = midi(note)
    s = saw(f, t) * 0.7 + np.sin(2 * np.pi * f * t) * 0.6
    s = filt(s, "lowpass", 520)
    env = np.minimum(t / 0.004, 1) * np.clip((length - t) / 0.02, 0, 1)
    return s * env


def riser(length):
    t = t_arr(length)
    n = rng.standard_normal(len(t))
    out_ = np.zeros(len(t))
    seg = 2048
    for i in range(0, len(t), seg):
        frac = i / len(t)
        f = 400 + 9000 * frac ** 2
        out_[i : i + seg] = filt(n[i : i + seg], "bandpass", [f * 0.7, min(f * 1.4, 20000)])
    sweep = np.sin(2 * np.pi * np.cumsum(300 + 1500 * (t / length) ** 2) / SR) * 0.15
    return (out_ + sweep) * (t / length) ** 2


def crash():
    t = t_arr(2.2)
    n = rng.standard_normal(len(t))
    return filt(n, "highpass", 4000) * np.exp(-t * 2.2) * 0.5


# ---------- 화성: C - G - Am - F (밝은 I-V-vi-IV) ----------
PROG = [
    (48, [60, 64, 67, 72]),  # C
    (43, [59, 62, 67, 71]),  # G
    (45, [60, 64, 69, 72]),  # Am
    (41, [60, 65, 69, 72]),  # F
]
ARP = [0, 1, 2, 3, 2, 1, 2, 3]

K, CL, OH = kick(), clap(), hat(True)
duck = np.ones(N)  # 사이드체인
step = BEAT / 4

for bar in range(18):
    b0 = bar * BAR
    root, chord = PROG[bar % 4]
    intro = bar < 2 or bar == 6 or bar >= 15
    end = bar >= 15
    if end:
        continue
    for beat in range(4):
        tb = b0 + beat * BEAT
        if not intro:
            add(K, tb, 0.95)
            i = int(tb * SR)
            L = int(0.18 * SR)
            if i < N:
                seg = min(L, N - i)
                duck[i : i + seg] = np.minimum(duck[i : i + seg], 0.35 + 0.65 * np.linspace(0, 1, seg) ** 0.7)
            if beat in (1, 3):
                add(CL, tb, 0.55)
            add(OH, tb + BEAT / 2, 0.22, 0.3)
            # 오프비트 베이스 (8분)
            add(bass(root, BEAT / 2 * 0.9), tb + BEAT / 2, 0.55)
            add(bass(root + 12, BEAT / 4 * 0.8), tb + BEAT * 0.75, 0.25)
        for s16 in range(4):
            acc = 0.16 if s16 % 2 == 0 else 0.09
            add(hat(), tb + s16 * step, acc, -0.3 + 0.2 * s16)
    # 아르페지오 16분
    for s in range(16):
        n = chord[ARP[s % 8]] + 12
        add(pluck(n), b0 + s * step, 0.16 if intro else 0.13, 0.4 if s % 2 else -0.4)
    # 코드 스탭 (오프비트 + 싱코페이션)
    if not intro:
        for pos in (0.5, 1.5, 2.25, 3.0, 3.5):
            add(supersaw(chord, BEAT * 0.35), b0 + pos * BEAT, 0.42)
    else:
        add(supersaw(chord, BAR * 0.95, 1800), b0, 0.18)

# 인트로 스네어 롤 (마디 1)
for i in range(16):
    t0 = BAR + i * step
    add(snare(), t0, 0.15 + 0.35 * i / 16)
add(riser(BAR), BAR, 0.35)

# 드롭 크래시
for t0 in (2 * BAR, 7 * BAR, 11 * BAR, 14 * BAR):
    add(crash(), t0, 0.5)
# 장면 전환 전 라이저
for b in (6, 10, 13):
    add(riser(BAR), b * BAR, 0.32)
# 마지막: 코드 링아웃
add(supersaw([60, 64, 67, 72, 76], 5.5, 2600), 15 * BAR, 0.55)
add(crash(), 15 * BAR, 0.45)

out[:, 0] *= duck
out[:, 1] *= duck
# 끝 페이드
fade = int(1.2 * SR)
out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = out[int(OFF * SR):]
out = np.tanh(out * 1.1)
out /= np.max(np.abs(out)) * 1.05
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else "music.wav", SR, (out * 32767).astype(np.int16))
print("ok")
