"""ECHO NOD 40초 영상용 배경음악 — 에코가 번지는 파스텔톤 (102.4 BPM, 1마디 = 2.34초).
부드러운 패드 + 종소리 아르페지오(핑퐁 딜레이) + 잔잔한 비트 + 긴 리버브.
  0-2마디  : 패드와 종소리만 (인트로)
  2-       : 살짝 숨 쉬는 킥·셰이커·서브 베이스가 들어옴
  6-8마디  : 차 탑승 — 비트 빠지고 종소리 에코만
  14마디~  : 엔딩 — 큰 화음이 울리며 길게 사라짐
사용: python3 music.py music_base.wav
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
BPM = 128 / 1.25
BEAT = 60 / BPM
BAR = BEAT * 4
DUR = 43.5
N = int(SR * DUR)
rng = np.random.default_rng(11)
dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); echo = np.zeros((N, 2))


def T(sec): return np.arange(int(sec * SR)) / SR
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def filt(x, kind, f): return sosfilt(butter(2, f, btype=kind, fs=SR, output='sos'), x)


def add(buf, sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(sig), 0] += sig * g * l * 1.414; buf[i:i + len(sig), 1] += sig * g * r * 1.414


# ---------- 악기 ----------
def pad(notes, length):
    t = T(length); s = np.zeros(len(t))
    for n in notes:
        f = midi(n)
        for d in (-.07, .0, .07):
            ph = rng.random() * 6.28
            s += np.sin(2 * np.pi * f * 2 ** (d / 12) * t + ph) + .25 * np.sin(4 * np.pi * f * 2 ** (d / 12) * t + ph)
    s /= len(notes) * 3
    env = np.minimum(t / 1.1, 1) * np.clip((length - t) / 1.4, 0, 1)
    return filt(s, 'lowpass', 1800) * env * (1 + .08 * np.sin(2 * np.pi * .3 * t))


def bell(note, length=1.6):
    t = T(length); f = midi(note)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7) \
        + .18 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return s * np.minimum(t / .004, 1)


def kick():
    t = T(.4); f = 45 + 70 * np.exp(-t * 22)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * .9


def shaker():
    t = T(.09); return filt(rng.standard_normal(len(t)), 'bandpass', [5000, 11000]) * np.exp(-t * 45) * .5


def snap():
    t = T(.25); n = filt(rng.standard_normal(len(t)), 'bandpass', [1200, 4000])
    return n * np.exp(-t * 30) * .6


def sub(note, length):
    t = T(length); f = midi(note)
    return np.sin(2 * np.pi * f * t) * np.minimum(t / .03, 1) * np.clip((length - t) / .2, 0, 1)


# ---------- 곡 ----------
# Fmaj9 · Am7 · Dm9 · B♭maj7(#11)  — 따뜻하고 맑은 파스텔 진행
CH = [[53, 57, 60, 64, 67], [57, 60, 64, 67, 71], [50, 57, 60, 64, 65], [46, 57, 62, 65, 69]]
BASS = [41, 45, 38, 46]
ARP = [[72, 76, 79, 81, 84, 81, 79, 76], [72, 76, 79, 83, 84, 83, 79, 76], [69, 72, 76, 77, 81, 77, 76, 72], [69, 74, 77, 81, 82, 81, 77, 74]]
NB = int(DUR / BAR) + 1
for b in range(NB):
    t0, c = b * BAR, b % 4
    end = b >= 14
    add(wet, pad(CH[c], BAR + 1.6), t0 - .2, .55 if not end else .75)
    add(dry, pad(CH[c], BAR + 1.6), t0 - .2, .18)
    # 종소리 아르페지오 (8분) → 핑퐁 에코로 번짐
    for i, n in enumerate(ARP[c]):
        if b < 1 and i % 2: continue
        if 6 <= b <= 7 and i % 2: continue
        g = .16 if b < 14 else .12 * max(0, 1 - (b - 14) * .5)
        add(echo, bell(n), t0 + i * BEAT / 2, g, (-.45, .45)[i % 2])
    # 비트
    beat_on = 2 <= b < 14 and not (6 <= b <= 7)
    if beat_on or b == 8:
        for k in range(4):
            if beat_on: add(dry, kick(), t0 + k * BEAT, .55)
            add(dry, shaker(), t0 + k * BEAT + BEAT / 2, .25, .3)
            add(dry, shaker(), t0 + k * BEAT + BEAT * .75, .12, -.3)
        if beat_on:
            add(wet, snap(), t0 + BEAT, .35); add(wet, snap(), t0 + 3 * BEAT, .35)
    if b >= 2 and b < 15:
        add(dry, sub(BASS[c], BAR * .95), t0, .32 if beat_on else .18)
# 엔딩 화음 (영상 약 33초 = 구가 차오르는 순간)
add(wet, pad([53, 60, 64, 67, 72, 76], 7.5), 36.1, 1.0)
for i, n in enumerate([84, 88, 91, 96]): add(echo, bell(n, 3.0), 36.5 + i * .18, .14, (-.5, .5)[i % 2])

# ---------- 공간 ----------
# 핑퐁 딜레이 (점8분, 피드백) + 긴 리버브
d = int(BEAT * .75 * SR); e = echo.copy()
for k in range(1, 7):
    g = .55 ** k; sh = d * k
    side = k % 2
    e[sh:, side] += echo[:-sh, 0] * g * .7 + echo[:-sh, 1] * g * .3
e = np.stack([filt(e[:, 0], 'lowpass', 6000), filt(e[:, 1], 'lowpass', 6000)], 1)
ir_t = T(3.2); ir = rng.standard_normal((len(ir_t), 2)) * np.exp(-ir_t * 1.9)[:, None]
ir = np.stack([filt(ir[:, 0], 'lowpass', 5000), filt(ir[:, 1], 'lowpass', 5000)], 1)
src = wet + e * .6
rv = np.stack([fftconvolve(src[:, 0], ir[:, 0])[:N], fftconvolve(src[:, 1], ir[:, 1])[:N]], 1)
rv /= np.abs(rv).max() + 1e-9
mix = dry + e + wet * .5 + rv * .55
# 부드러운 펌핑(킥에 숨 쉬듯)
tt = np.arange(N) / SR; ph = (tt % BEAT) / BEAT
mix *= (1 - .18 * np.exp(-ph * 6) * ((tt > 2 * BAR) & (tt < 14 * BAR) & ~((tt > 6 * BAR) & (tt < 8 * BAR))))[:, None]
fade = np.clip((DUR - tt) / 2.5, 0, 1) * np.minimum(tt / .3, 1)
mix *= fade[:, None]
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.2) * .9
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'music_base.wav', SR, (mix * 32767).astype(np.int16))
print('ok', DUR)
