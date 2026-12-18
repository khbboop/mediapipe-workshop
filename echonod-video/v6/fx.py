"""v6 효과음: 팝·탭·쿵·휘익·차임을 장면 타이밍에 얹는다.
먼저: python3 music.py music_base.wav  →  python3 fx.py"""
import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
sr, d = w.read('music_base.wav'); x = d.astype(np.float64) / 32768
S = 1.25  # 장면 시간 → 영상 시간
# index.html의 시간 휨(warpT)과 같은 식: 장면 시간 → 휨 전 시간 u (역함수)
def _ss(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
_U = np.linspace(0, 40, 40001); _T = _U - .75 * _ss(4.4, 6.3, _U) + .75 * _ss(10.0, 13.1, _U) + .4 * _ss(13.3, 16.6, _U) - .6 * _ss(19.55, 21.0, _U) - .55 * _ss(21.0, 22.1, _U) - .5 * _ss(22.1, 23.2, _U) + .65 * _ss(24.4, 26.0, _U)
INS, INS_U, INSD = 16.45, 16.077, 2.8  # 삽입 장면 (플레이리스트 합치기)
def VT(t): return (float(np.interp(t, _T, _U)) + (INSD if t > INS else 0)) * S
def VI(s): return (INS_U + s) * S  # 삽입 구간 안의 시간
rng = np.random.default_rng(9); fx = np.zeros_like(x); duck = np.ones(len(x)); T = np.arange(len(x)) / sr
def put(sig, t0, g=1, pan=0):
    j = int(t0 * sr); L = min(len(sig), len(x) - j)
    if L <= 0: return
    fx[j:j + L, 0] += sig[:L] * g * (1 - max(pan, 0)); fx[j:j + L, 1] += sig[:L] * g * (1 + min(pan, 0))
def bp(s, a, b): return lfilter(*butter(2, [a / (sr / 2), b / (sr / 2)], 'band'), s)
def boom(H, g=1):
    H = VT(H)
    m = int(1.1 * sr); t = np.arange(m) / sr
    s = np.sin(2 * np.pi * np.cumsum(42 + 90 * np.exp(-t * 18)) / sr) * np.exp(-t * 3.2) * .75 + rng.standard_normal(m) * np.exp(-t * 260) * .3
    put(s, H, g); n = int(.45 * sr); nz = rng.standard_normal(n); seg = np.zeros(n)
    for k in range(6):
        a, b = k * n // 6, (k + 1) * n // 6; f = 800 + 5000 * (k / 5) ** 2; seg[a:b] = bp(nz, f * .7, min(f * 1.4, 20000))[a:b]
    put(seg * np.linspace(0, 1, n) ** 2.5 * .3, H - .45, g)
    global duck; duck *= 1 - .4 * np.exp(-((T - H - .25) / .35) ** 2)
def popp(t0, f=520, g=.35):  # 뽁: 위로 튀는 짧은 톤
    t0 = VT(t0) if t0 >= 0 else -t0  # 음수 = 영상 시간 그대로
    m = int(.12 * sr); t = np.arange(m) / sr
    s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t * 40))) / sr) * np.exp(-t * 30)
    put(s, t0, g, rng.uniform(-.4, .4))
def tap(t0, g=.5):
    t0 = VT(t0) if t0 >= 0 else -t0  # 음수 = 영상 시간 그대로
    m = int(.05 * sr); t = np.arange(m) / sr
    put(bp(rng.standard_normal(m), 2500, 7000) * np.exp(-t * 140) * .5 + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) * .1, t0, g)
def whoosh(a, b, g=1.0):
    a, b = VT(a), VT(b)
    n = int((b - a) * sr); nz = rng.standard_normal(n); seg = np.zeros(n)
    for k in range(10):
        p, q = k * n // 10, (k + 1) * n // 10; f = 1200 + 2600 * np.sin(np.pi * (k + .5) / 10); seg[p:q] = bp(nz, f * .6, f * 1.5)[p:q]
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5 * .3; pan = np.linspace(0, 1, n); j = int(a * sr)
    fx[j:j + n, 0] += seg * env * np.cos(pan * np.pi / 2) * 1.3 * g; fx[j:j + n, 1] += seg * env * np.sin(pan * np.pi / 2) * 1.3 * g
def chime(t0, fs, g=1):
    t0 = VT(t0) if t0 >= 0 else -t0  # 음수 = 영상 시간 그대로
    m = int(1.4 * sr); t = np.arange(m) / sr
    put(sum(np.sin(2 * np.pi * f * t) * a for f, a in zip(fs, (.2, .1))) * np.exp(-t * 3.2) * (1 - np.exp(-t * 400)), t0, g)

for H in (3.75, 13.15, 20.95, 23.9): boom(H, .45)  # 파스텔 음악에 맞게 부드럽게
boom(8.95, .35); boom(26.25, .4)
POPS = [.7, 4.5, 4.6, 4.7, 4.9, 5.7, *[6.05 + .06 * i for i in range(7)], 7.45, 7.53, 7.61, 7.6, 8.55,
        13.8, 16.8, 17.0, 16.85, 16.9, 17.5, 17.95, 18.45, 18.85, 19.85, *[20.95 + .055 * i for i in range(12)],
        22.15, 22.2, 22.25, 26.45]
for i, t0 in enumerate(POPS): popp(t0, 480 + 90 * (i % 5), .28)
for t0 in (5.38, 6.62, 8.95, 17.8, 18.8): tap(t0, .9)
for k in range(13): tap(7.85 + (k + .5) * .65 / 13, .45)  # 타이핑
whoosh(9.7, 13.2); whoosh(20.0, 20.9, .7)
NOTE = [(784.0, 1174.7), (880.0, 1318.5), (987.8, 1480.0), (1174.7, 1760.0)]
for t0, fs in zip((14.15, 14.6, 15.05, 15.5), NOTE): chime(t0, fs, .9)
chime(15.95, (1046.5, 1568.0), 1.1); chime(15.95, (1318.5, 2093.0), .7)
chime(17.8, (1568.0, 2349.3), .6); chime(18.85, (1318.5, 1975.5), .7); chime(27.4, (1046.5, 1568.0), .9)
# 플레이리스트 합치기: 카드가 튀어나오고 곡이 한 곡씩 채워짐
for s0 in (.62, .75): popp(-VI(s0), 520, .28)
for k, s0 in enumerate((.85, 1.1, 1.35, 1.6, 1.85)): tap(-VI(s0), .35)
chime(-VI(2.15), (1174.7, 1760.0), .7)
x[:, 0] *= duck; x[:, 1] *= duck; x += fx; x /= max(1, np.abs(x).max() / .97)
w.write('music.wav', sr, (x * 32767).astype(np.int16)); print('ok', len(x) / sr)
