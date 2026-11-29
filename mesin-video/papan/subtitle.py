"""Pembentukan frasa subtitle dari kata-kata yang memiliki cap waktu."""
import re

def frasa(kata, maks=4):
    """Kata berwaktu -> frasa subtitle: potong di tanda baca / jeda >0,35 dtk / `maks` kata; ekor satu kata digabung."""
    import re
    out, cur = [], []
    for i, k in enumerate(kata):
        cur.append(k)
        nx = kata[i + 1] if i + 1 < len(kata) else None
        jeda = nx and nx["t0"] - k["t1"] > 0.35
        if re.search(r"[.,!?;:]$", k["teks"]) or jeda or len(cur) >= maks or not nx:
            if len(cur) == 1 and out and not re.search(r"[.!?:]$", out[-1][2]) and k["t0"] - out[-1][1] < 0.35 and len(out[-1][2].split()) < maks + 2:
                out[-1] = [out[-1][0], round(k["t1"], 2), out[-1][2] + " " + k["teks"]]
            else:
                out.append([round(cur[0]["t0"], 2), round(cur[-1]["t1"], 2), " ".join(x["teks"] for x in cur)])
            cur = []
    return out
